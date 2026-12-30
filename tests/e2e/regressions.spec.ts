import { expect, test } from "@playwright/test";
import {
  newAdminApiContext,
  seedDeclinedConsent,
  setTestIp,
} from "./helpers";

test.describe("web safety regressions", () => {
  test("theme transition rejection is handled without an unhandled promise rejection", async ({
    page,
    context,
  }) => {
    await setTestIp(context, "theme-rejection");
    await seedDeclinedConsent(page);
    await page.addInitScript(() => {
      const w = window as unknown as { __unhandled: string[] };
      w.__unhandled = [];
      window.addEventListener("unhandledrejection", (event) => {
        w.__unhandled.push(String(event.reason));
      });
      Object.defineProperty(document, "startViewTransition", {
        configurable: true,
        value: (callback: () => void) => {
          callback();
          return {
            ready: Promise.resolve(),
            finished: Promise.reject(new Error("transition aborted")),
            updateCallbackDone: Promise.resolve(),
            skipTransition: () => undefined,
          };
        },
      });
    });

    await page.goto("/");
    await page.getByRole("button", { name: "Switch to light mode" }).click();
    await page.waitForTimeout(300);
    const unhandled = await page.evaluate(
      () => (window as unknown as { __unhandled: string[] }).__unhandled,
    );
    expect(unhandled).toEqual([]);
  });

  test("unauthenticated /admin never embeds analytics data in the response", async ({
    page,
    context,
    playwright,
    baseURL,
  }) => {
    await setTestIp(context, "admin-analytics-gate");
    const admin = await newAdminApiContext(playwright, baseURL!, "admin-analytics-admin");
    const suffix = Date.now().toString(36);
    const release = await admin.post("/api/admin/releases/", {
      data: {
        version: `6.${Date.now().toString().slice(-5)}.0`,
        channel: "stable",
        published: true,
        releasedAt: "2026-12-24",
        downloads: {},
        changelog: `analytics gate ${suffix}`,
      },
    });
    const created = ((await release.json()) as { release: { id: string } }).release;

    // Seed analytics with a distinctive volume of page views.
    const anon = await newAdminApiContext(playwright, baseURL!, "admin-analytics-views");
    for (let i = 0; i < 17; i += 1) {
      expect(
        (
          await anon.post("/api/analytics/event/", {
            data: { type: "page_view", path: `/analytics-gate-${suffix}` },
          })
        ).status(),
      ).toBe(204);
    }

    await context.clearCookies();
    const response = await page.goto("/admin/");
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { name: "Admin sign in" })).toBeVisible();
    const bodyText = await page.locator("body").innerText();
    expect(bodyText).not.toContain("Page views");
    expect(bodyText).not.toContain("Analytics");
    const html = await page.content();
    expect(html).not.toContain("analytics-gate");

    expect((await admin.delete(`/api/admin/releases/?id=${encodeURIComponent(created.id)}`)).status()).toBe(200);
    await anon.dispose();
    await admin.dispose();
  });
});
