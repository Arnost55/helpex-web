import { readFileSync } from "node:fs";
import { expect, test, type APIRequestContext } from "@playwright/test";
import {
  loginAdminApi,
  loginViaUi,
  newAdminApiContext,
  newApiContext,
  seedDeclinedConsent,
  setTestIp,
  uniqueSuffix,
} from "./helpers";

interface WaitlistEntry {
  id: number;
  email: string;
  name: string;
  status: "pending" | "invited" | "accepted" | "declined";
  notes: string;
  createdAt: string;
  deletedAt: string | null;
}

async function listWaitlist(api: APIRequestContext): Promise<WaitlistEntry[]> {
  const response = await api.get("/api/admin/waitlist/");
  expect(response.status()).toBe(200);
  const body = (await response.json()) as { entries: WaitlistEntry[] };
  return body.entries;
}

test.describe("waitlist CRUD and CSV export", () => {
  test("public signup, admin status/notes updates, formula-safe CSV, soft delete and restore", async ({
    playwright,
    baseURL,
  }) => {
    const suffix = uniqueSuffix();
    const publicApi = await newApiContext(playwright, baseURL!, "waitlist-public");
    const admin = await newApiContext(playwright, baseURL!, "waitlist-admin");
    await loginAdminApi(admin);

    // Public signup validation and persistence.
    const invalidEmail = await publicApi.post("/api/waitlist/", {
      data: { email: "not-an-email", name: "Nope" },
    });
    expect(invalidEmail.status()).toBe(400);

    const leadEmail = `lead-${suffix}@example.com`;
    const formulaEmail = `formula-${suffix}@example.com`;
    for (const payload of [
      { email: leadEmail, name: "E2E Lead" },
      { email: formulaEmail, name: "=HYPERLINK(\"https://evil.example\",\"click\")" },
    ]) {
      const signup = await publicApi.post("/api/waitlist/", { data: payload });
      expect(signup.status()).toBe(200);
      expect(await signup.json()).toEqual({ ok: true });
    }

    let entries = await listWaitlist(admin);
    const lead = entries.find((entry) => entry.email === leadEmail);
    expect(lead, "created lead should be listed").toBeTruthy();
    expect(lead).toMatchObject({
      email: leadEmail,
      name: "E2E Lead",
      status: "pending",
      notes: "",
      deletedAt: null,
    });
    const formulaLead = entries.find((entry) => entry.email === formulaEmail);
    expect(formulaLead, "formula lead should be listed").toBeTruthy();

    // Update status and notes in one admin PATCH.
    const patch = await admin.patch("/api/admin/waitlist/", {
      data: {
        id: lead!.id,
        status: "accepted",
        notes: "Priority lead - follow up next week",
      },
    });
    expect(patch.status()).toBe(200);
    expect(patch.headers()["cache-control"]).toBe("no-store");
    expect(await patch.json()).toEqual({ ok: true });

    entries = await listWaitlist(admin);
    expect(entries.find((entry) => entry.id === lead!.id)).toMatchObject({
      status: "accepted",
      notes: "Priority lead - follow up next week",
    });

    // CSV export: headers, content, and formula-injection escaping.
    const exportResponse = await admin.get("/api/admin/export/?view=all");
    expect(exportResponse.status()).toBe(200);
    expect(exportResponse.headers()["content-type"]).toBe("text/csv; charset=utf-8");
    expect(exportResponse.headers()["content-disposition"]).toContain(
      'attachment; filename="helpex-waitlist.csv"',
    );
    expect(exportResponse.headers()["cache-control"]).toBe("no-store");
    const csv = await exportResponse.text();
    const lines = csv.split("\r\n").filter(Boolean);
    expect(lines[0]).toBe("id,email,name,status,notes,created_at");
    expect(csv).toContain(`${lead!.id},${leadEmail},E2E Lead,accepted,Priority lead - follow up next week,`);
    expect(csv).toContain(
      `,"'=HYPERLINK(""https://evil.example"",""click"")",pending,,`,
    );

    // Soft delete hides the entry from the default export but keeps it in view=all.
    const softDelete = await admin.delete(`/api/admin/waitlist/?id=${lead!.id}`);
    expect(softDelete.status()).toBe(200);
    expect(await softDelete.json()).toEqual({ ok: true });

    entries = await listWaitlist(admin);
    const deletedLead = entries.find((entry) => entry.id === lead!.id);
    expect(
      deletedLead,
      "default admin GET must not return soft-deleted rows",
    ).toBeUndefined();

    const allEntriesResponse = await admin.get("/api/admin/waitlist/?view=all");
    expect(allEntriesResponse.status()).toBe(200);
    const allEntries = ((await allEntriesResponse.json()) as {
      entries: WaitlistEntry[];
    }).entries;
    expect(allEntries.find((entry) => entry.id === lead!.id)?.deletedAt).toBeTruthy();

    const activeExport = await (await admin.get("/api/admin/export/")).text();
    expect(activeExport).not.toContain(leadEmail);
    const allExport = await (await admin.get("/api/admin/export/?view=all")).text();
    expect(allExport).toContain(leadEmail);

    // Restore via query id (older UI/API shape) puts the entry back into the
    // active view.
    const restore = await admin.post(`/api/admin/waitlist/restore/?id=${lead!.id}`);
    expect(restore.status()).toBe(200);
    expect(await restore.json()).toEqual({ ok: true });

    entries = await listWaitlist(admin);
    expect(entries.find((entry) => entry.id === lead!.id)?.deletedAt).toBeNull();
    const restoredExport = await (await admin.get("/api/admin/export/")).text();
    expect(restoredExport).toContain(leadEmail);

    // Restore also accepts the JSON body id.
    expect((await admin.delete(`/api/admin/waitlist/?id=${lead!.id}`)).status()).toBe(200);
    const restoreBody = await admin.post("/api/admin/waitlist/restore/", {
      data: { id: lead!.id },
    });
    expect(restoreBody.status()).toBe(200);
    expect(await restoreBody.json()).toEqual({ ok: true });

    // Filtered export honours active status/query filters instead of exporting
    // every active row.
    const filteredExport = await admin.get(
      `/api/admin/export/?view=active&status=accepted&q=${encodeURIComponent(leadEmail)}`,
    );
    expect(filteredExport.status()).toBe(200);
    const filteredCsv = await filteredExport.text();
    expect(filteredCsv).toContain(leadEmail);
    expect(filteredCsv).not.toContain(formulaEmail);

    await admin.dispose();
    await publicApi.dispose();
  });

  test("normalizes email before dedupe and revives soft-deleted signups", async ({
    playwright,
    baseURL,
  }) => {
    const suffix = uniqueSuffix();
    const publicApi = await newApiContext(playwright, baseURL!, "waitlist-normalize");
    const admin = await newAdminApiContext(playwright, baseURL!, "waitlist-normalize-admin");
    const mixedEmail = `Mixed-${suffix}@Example.COM`;
    const normalizedEmail = mixedEmail.toLowerCase();

    expect(
      (await publicApi.post("/api/waitlist/", {
        data: { email: mixedEmail, name: "First Signup" },
      })).status(),
    ).toBe(200);
    expect(
      (await publicApi.post("/api/waitlist/", {
        data: { email: normalizedEmail, name: "Duplicate Signup" },
      })).status(),
    ).toBe(200);

    let entries = await listWaitlist(admin);
    const matching = entries.filter((entry) => entry.email.toLowerCase() === normalizedEmail);
    expect(matching).toHaveLength(1);
    expect(matching[0]).toMatchObject({
      email: normalizedEmail,
      name: "First Signup",
      status: "pending",
    });

    // Soft-delete, then sign up again: the same row is revived as pending.
    expect((await admin.delete(`/api/admin/waitlist/?id=${matching[0].id}`)).status()).toBe(200);
    entries = await listWaitlist(admin);
    expect(entries.some((entry) => entry.id === matching[0].id)).toBe(false);

    expect(
      (await publicApi.post("/api/waitlist/", {
        data: { email: mixedEmail, name: "Returning Signup" },
      })).status(),
    ).toBe(200);

    entries = await listWaitlist(admin);
    expect(entries.find((entry) => entry.id === matching[0].id)).toMatchObject({
      email: normalizedEmail,
      name: "Returning Signup",
      status: "pending",
      notes: "",
      deletedAt: null,
    });

    await admin.dispose();
    await publicApi.dispose();
  });

  test("waitlist admin UI updates status and downloads the CSV", async ({
    page,
    context,
  }) => {
    await setTestIp(context, "waitlist-ui");
    await seedDeclinedConsent(page);
    const suffix = uniqueSuffix();
    const email = `ui-${suffix}@example.com`;
    const invitedEmail = `ui-invited-${suffix}@example.com`;

    const seed = await page.request.post("/api/waitlist/", {
      data: { email, name: "UI Lead" },
    });
    expect(seed.status()).toBe(200);
    const seedSecond = await page.request.post("/api/waitlist/", {
      data: { email: invitedEmail, name: "UI Invited Lead" },
    });
    expect(seedSecond.status()).toBe(200);

    await loginViaUi(page);

    const section = page.locator('section[aria-label="Waitlist and leads"]');
    await expect(section.getByText(email, { exact: true })).toBeVisible();

    const statusSelect = section.getByLabel(`Status for ${email}`);
    await expect(statusSelect).toHaveValue("pending");

    const patchResponse = page.waitForResponse(
      (response) =>
        response.url().includes("/api/admin/waitlist/") &&
        response.request().method() === "PATCH",
    );
    await statusSelect.selectOption("invited");
    expect((await patchResponse).status()).toBe(200);
    await expect(statusSelect).toHaveValue("invited");

    // Applying a status filter must narrow the CSV download to the current view.
    await section.getByLabel("Filter waitlist by status").selectOption("invited");
    await expect(section.getByText(email, { exact: true })).toBeVisible();
    await expect(section.getByText(invitedEmail, { exact: true })).toHaveCount(0);

    const downloadPromise = page.waitForEvent("download");
    await section.getByRole("button", { name: "Export CSV" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("helpex-waitlist.csv");

    const filePath = await download.path();
    expect(filePath, "download should be saved to a temp path").toBeTruthy();
    const csv = readFileSync(filePath!, "utf8");
    const lines = csv.split("\r\n").filter(Boolean);
    expect(lines[0]).toBe("id,email,name,status,notes,created_at");
    expect(csv).toContain(`,${email},UI Lead,invited,,`);
    expect(csv).not.toContain(invitedEmail);
  });
});
