import { expect, test } from "@playwright/test";
import { E2E_ADMIN_PASSWORD } from "./env";
import {
  loginAdminApi,
  loginViaUi,
  newApiContext,
  setTestIp,
} from "./helpers";

test.describe("admin authentication and 401 gating", () => {
  test("admin APIs reject unauthenticated requests with 401", async ({
    playwright,
    baseURL,
  }) => {
    const api = await newApiContext(playwright, baseURL!, "anon-admin");

    const session = await api.get("/api/admin/session/");
    expect(session.status()).toBe(200);
    expect(session.headers()["cache-control"]).toBe("no-store");
    expect(await session.json()).toEqual({ authenticated: false, configured: true });

    const calls: Array<{ name: string; run: () => Promise<{ status(): number; json(): Promise<unknown> }> }> = [
      { name: "GET waitlist", run: () => api.get("/api/admin/waitlist/") },
      { name: "GET export", run: () => api.get("/api/admin/export/?view=all") },
      { name: "GET site", run: () => api.get("/api/admin/site/") },
      { name: "GET releases", run: () => api.get("/api/admin/releases/") },
      { name: "GET inbox", run: () => api.get("/api/admin/inbox/") },
      { name: "GET team", run: () => api.get("/api/admin/team/") },
      {
        name: "PATCH site",
        run: () => api.patch("/api/admin/site/", { data: { banner: { active: true } } }),
      },
      {
        name: "POST releases",
        run: () => api.post("/api/admin/releases/", { data: { version: "9.9.9" } }),
      },
      { name: "DELETE waitlist", run: () => api.delete("/api/admin/waitlist/?id=1") },
      { name: "PATCH inbox", run: () => api.patch("/api/admin/inbox/", { data: { id: "in-x", resolved: true } }) },
    ];

    for (const call of calls) {
      const response = await call.run();
      expect(response.status(), `${call.name} should require auth`).toBe(401);
      expect(await response.json(), call.name).toEqual({ error: "Unauthorized." });
    }

    await api.dispose();
  });

  test("login, session persistence, sign out, and same-origin enforcement", async ({
    page,
    context,
    playwright,
    baseURL,
  }) => {
    await setTestIp(context, "admin-auth-ui");
    const api = await newApiContext(playwright, baseURL!, "admin-auth-api");

    // Cross-origin browser metadata must be rejected before auth is attempted.
    const crossOrigin = await api.post("/api/admin/login/", {
      headers: {
        origin: "https://evil.example",
        "sec-fetch-site": "cross-site",
      },
      data: { password: E2E_ADMIN_PASSWORD },
    });
    expect(crossOrigin.status()).toBe(403);
    expect(await crossOrigin.json()).toEqual({ error: "Request rejected." });

    // Unauthenticated visit shows the sign-in form.
    await page.goto("/admin/");
    await expect(page.getByRole("heading", { name: "Admin sign in" })).toBeVisible();

    // Wrong password stays signed out and surfaces the server error.
    await page.getByLabel("Admin password").fill("definitely-wrong-password");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Incorrect password." })).toBeVisible();

    const beforeLogin = await api.get("/api/admin/session/");
    expect(await beforeLogin.json()).toEqual({ authenticated: false, configured: true });

    // Correct password opens the dashboard and sets an httpOnly session cookie.
    await page.getByLabel("Admin password").fill(E2E_ADMIN_PASSWORD);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Waitlist signups" })).toBeVisible();

    const cookies = await context.cookies();
    const adminCookie = cookies.find((cookie) => cookie.name === "hx_admin");
    expect(adminCookie, "hx_admin cookie should be set").toBeTruthy();
    expect(adminCookie?.httpOnly).toBe(true);
    expect(adminCookie?.sameSite).toBe("Lax");

    // Authenticated page requests can reach admin APIs.
    const authenticated = await page.request.get("/api/admin/waitlist/");
    expect(authenticated.status()).toBe(200);
    expect(authenticated.headers()["cache-control"]).toBe("no-store");

    // Reload preserves the session.
    await page.reload();
    await expect(page.getByRole("heading", { name: "Waitlist signups" })).toBeVisible();

    // Sign out clears the cookie and re-locks admin APIs.
    await page.locator("aside").getByRole("button", { name: "Sign out" }).click();
    await expect(page.getByRole("heading", { name: "Admin sign in" })).toBeVisible();
    expect((await context.cookies()).find((cookie) => cookie.name === "hx_admin")).toBeUndefined();
    const afterLogout = await page.request.get("/api/admin/waitlist/");
    expect(afterLogout.status()).toBe(401);

    // API login/logout round-trip.
    await loginAdminApi(api);
    const authedSession = await api.get("/api/admin/session/");
    expect(await authedSession.json()).toEqual({ authenticated: true, configured: true });
    const logout = await api.post("/api/admin/logout/");
    expect(logout.status()).toBe(200);
    expect(await logout.json()).toEqual({ ok: true });
    const loggedOut = await api.get("/api/admin/waitlist/");
    expect(loggedOut.status()).toBe(401);

    await api.dispose();
  });

  test("UI login helper reaches the waitlist dashboard", async ({ page, context }) => {
    await setTestIp(context, "admin-helper-ui");
    await loginViaUi(page);
    await expect(page.getByRole("heading", { name: "Waitlist signups" })).toBeVisible();
  });
});
