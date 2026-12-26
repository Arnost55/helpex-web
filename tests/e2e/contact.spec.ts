import { expect, test } from "@playwright/test";
import {
  loginViaUi,
  newAdminApiContext,
  newApiContext,
  seedDeclinedConsent,
  setTestIp,
  uniqueIp,
  uniqueSuffix,
} from "./helpers";

interface InboxItem {
  id: string;
  kind: "contact" | "bug";
  name: string;
  email: string;
  subject: string;
  message: string;
  source: string;
  createdAt: string;
  resolved: boolean;
}

test.describe("contact persistence, inbox triage, and rate limits", () => {
  test("POST /api/contact persists to inbox before email delivery and triages in admin UI", async ({
    page,
    context,
    playwright,
    baseURL,
  }) => {
    const suffix = uniqueSuffix();
    const contact = await newApiContext(playwright, baseURL!, "contact-api");
    const admin = await newAdminApiContext(playwright, baseURL!, "contact-admin-ui");
    await setTestIp(context, "contact-ui");
    await seedDeclinedConsent(page);

    const payload = {
      name: "E2E Contact",
      email: `contact-${suffix}@example.com`,
      interest: "Product collaboration",
      note: `E2E contact note ${suffix}`,
      website: "",
    };

    const submitted = await contact.post("/api/contact/", { data: payload });
    // RESEND_API_KEY is blanked by playwright.config.ts, so email delivery is
    // unconfigured (503) while the submission must already be persisted.
    expect(submitted.status()).toBe(503);
    const submittedBody = (await submitted.json()) as { error?: string; ok?: boolean };
    expect(submittedBody.ok).not.toBe(true);
    expect(submittedBody.error).toContain("Email delivery is not configured");

    const inboxResponse = await admin.get("/api/admin/inbox/");
    expect(inboxResponse.status()).toBe(200);
    expect(inboxResponse.headers()["cache-control"]).toBe("no-store");
    const inbox = ((await inboxResponse.json()) as { items: InboxItem[] }).items;
    const item = inbox.find((entry) => entry.email === payload.email);
    expect(item, "contact submission should be in admin inbox").toBeTruthy();
    expect(item).toMatchObject({
      kind: "contact",
      name: payload.name,
      email: payload.email,
      subject: payload.interest,
      message: payload.note,
      source: "site",
      resolved: false,
    });
    expect(item!.id).toMatch(/^in-/);

    // Triage lifecycle via UI: read, mark resolved, then reopen from Resolved tab.
    await loginViaUi(page);
    await page.locator("aside").getByRole("button", { name: "Contact & bug inbox" }).click();
    await expect(page.getByRole("heading", { name: "Triage inbox" })).toBeVisible();
    const inboxSection = page.locator('section[aria-label="Contact and bug inbox"]');
    await expect(inboxSection.getByText(payload.email, { exact: true })).toBeVisible();

    await inboxSection.getByRole("button", { name: `Read message: ${payload.interest}` }).click();
    await expect(inboxSection.getByText(payload.note, { exact: true })).toBeVisible();

    const resolveResponse = page.waitForResponse(
      (response) =>
        response.url().includes("/api/admin/inbox/") &&
        response.request().method() === "PATCH",
    );
    await inboxSection.getByRole("button", { name: "Mark resolved" }).click();
    expect((await resolveResponse).status()).toBe(200);
    await expect(inboxSection.getByText(payload.email, { exact: true })).toHaveCount(0);

    await inboxSection.getByRole("button", { name: /^Resolved/ }).click();
    await expect(inboxSection.getByText(payload.email, { exact: true })).toBeVisible();
    await expect(inboxSection.getByRole("button", { name: "Reopen" })).toBeVisible();

    const inboxAfterResolve = ((await (await admin.get("/api/admin/inbox/")).json()) as {
      items: InboxItem[];
    }).items;
    expect(inboxAfterResolve.find((entry) => entry.id === item!.id)?.resolved).toBe(true);

    // Delete via API and confirm removal.
    const deleted = await admin.delete(`/api/admin/inbox/?id=${encodeURIComponent(item!.id)}`);
    expect(deleted.status()).toBe(200);
    expect(await deleted.json()).toEqual({ ok: true });
    const inboxAfterDelete = ((await (await admin.get("/api/admin/inbox/")).json()) as {
      items: InboxItem[];
    }).items;
    expect(inboxAfterDelete.some((entry) => entry.id === item!.id)).toBe(false);

    await admin.dispose();
    await contact.dispose();
  });

  test("contact form UI surfaces delivery failure and still persists the message", async ({
    page,
    context,
    playwright,
    baseURL,
  }) => {
    await setTestIp(context, "contact-form-ui");
    await seedDeclinedConsent(page);
    const suffix = uniqueSuffix();
    const email = `form-${suffix}@example.com`;
    const note = `Form note ${suffix}`;

    await page.goto("/contact/");
    await page.locator("#name").fill("Form Tester");
    await page.locator("#email").fill(email);
    await page.locator("#interest").selectOption({ label: "Developer conversation" });
    await page.locator("#note").fill(note);

    const responsePromise = page.waitForResponse(
      (response) =>
        response.url().includes("/api/contact/") &&
        response.request().method() === "POST",
    );
    await page.getByRole("button", { name: "Send message" }).click();
    const response = await responsePromise;
    expect(response.status()).toBe(503);
    await expect(
      page.getByRole("alert").filter({ hasText: "Email delivery is not configured" }),
    ).toBeVisible();

    const admin = await newAdminApiContext(playwright, baseURL!, "contact-form-admin");
    const items = ((await (await admin.get("/api/admin/inbox/")).json()) as { items: InboxItem[] }).items;
    const saved = items.find((entry) => entry.email === email);
    expect(saved).toMatchObject({
      kind: "contact",
      name: "Form Tester",
      subject: "Developer conversation",
      message: note,
      source: "site",
      resolved: false,
    });
    await admin.dispose();
  });

  test("contact, waitlist, and login endpoints return 429 with Retry-After per client IP", async ({
    playwright,
    baseURL,
  }) => {
    // Contact: 5 requests per 10 minutes, then 429.
    const contactClient = await newApiContext(playwright, baseURL!, "rl-contact");
    for (let attempt = 1; attempt <= 5; attempt += 1) {
      const response = await contactClient.post("/api/contact/", {
        data: {
          name: "Rate Limit",
          email: `rl-${attempt}-${uniqueIp("addr")}@example.com`,
          interest: "Early access",
          note: "rate limit probe",
          website: "",
        },
      });
      expect(response.status(), `contact attempt ${attempt}`).toBe(503);
    }
    const contactLimited = await contactClient.post("/api/contact/", {
      data: {
        name: "Rate Limit",
        email: "rl-blocked@example.com",
        interest: "Early access",
        note: "blocked",
        website: "",
      },
    });
    expect(contactLimited.status()).toBe(429);
    expect(contactLimited.headers()["retry-after"]).toMatch(/^\d+$/);
    expect(Number(contactLimited.headers()["retry-after"])).toBeGreaterThan(0);
    expect(await contactLimited.json()).toEqual({
      error: "Too many messages sent from this address. Please wait a few minutes and try again.",
    });

    // A different client IP is not affected by the first bucket.
    const freshContact = await newApiContext(playwright, baseURL!, "rl-contact-fresh");
    const freshResponse = await freshContact.post("/api/contact/", {
      data: {
        name: "Fresh IP",
        email: `fresh-${uniqueSuffix()}@example.com`,
        interest: "Early access",
        note: "fresh bucket",
        website: "",
      },
    });
    expect(freshResponse.status()).toBe(503);

    // Waitlist: 5 requests per 10 minutes, then 429.
    const waitlistClient = await newApiContext(playwright, baseURL!, "rl-waitlist");
    for (let attempt = 1; attempt <= 5; attempt += 1) {
      const response = await waitlistClient.post("/api/waitlist/", {
        data: { email: `rl-waitlist-${attempt}-${uniqueSuffix()}@example.com`, name: "Rate Limit" },
      });
      expect(response.status(), `waitlist attempt ${attempt}`).toBe(200);
    }
    const waitlistLimited = await waitlistClient.post("/api/waitlist/", {
      data: { email: `rl-waitlist-blocked-${uniqueSuffix()}@example.com`, name: "Blocked" },
    });
    expect(waitlistLimited.status()).toBe(429);
    expect(waitlistLimited.headers()["retry-after"]).toMatch(/^\d+$/);
    expect(Number(waitlistLimited.headers()["retry-after"])).toBeGreaterThan(0);
    expect(await waitlistLimited.json()).toEqual({
      error: "Too many requests from this address. Please try again in a few minutes.",
    });

    // Admin login: 8 attempts per 10 minutes, then 429.
    const loginClient = await newApiContext(playwright, baseURL!, "rl-login");
    for (let attempt = 1; attempt <= 8; attempt += 1) {
      const response = await loginClient.post("/api/admin/login/", {
        data: { password: `wrong-${attempt}` },
      });
      expect(response.status(), `login attempt ${attempt}`).toBe(401);
    }
    const loginLimited = await loginClient.post("/api/admin/login/", {
      data: { password: "still-wrong" },
    });
    expect(loginLimited.status()).toBe(429);
    expect(loginLimited.headers()["retry-after"]).toMatch(/^\d+$/);
    expect(Number(loginLimited.headers()["retry-after"])).toBeGreaterThan(0);
    expect(await loginLimited.json()).toEqual({
      error: "Too many login attempts. Please wait a few minutes and try again.",
    });

    await contactClient.dispose();
    await freshContact.dispose();
    await waitlistClient.dispose();
    await loginClient.dispose();
  });
});
