import { expect, test, type Request } from "@playwright/test";
import {
  newAdminApiContext,
  setTestIp,
  uniqueSuffix,
} from "./helpers";

interface AnalyticsPayload {
  type: "page_view" | "download_click";
  path: string;
}

function analyticsPayload(request: Request): AnalyticsPayload | null {
  if (!request.url().includes("/api/analytics/event/")) {
    return null;
  }
  try {
    return request.postDataJSON() as AnalyticsPayload;
  } catch {
    return null;
  }
}

test.describe("consent gating for analytics", () => {
  test("declining consent persists and blocks all analytics requests", async ({
    page,
    context,
  }) => {
    await setTestIp(context, "consent-decline");
    const analyticsRequests: string[] = [];
    context.on("request", (request) => {
      if (request.url().includes("/api/analytics/event/")) {
        analyticsRequests.push(request.url());
      }
    });

    await page.goto("/", { waitUntil: "networkidle" });
    const banner = page.getByRole("region", { name: "Cookies and analytics" });
    await expect(banner).toBeVisible();
    await expect(banner.getByRole("heading", { name: "Cookies & analytics" })).toBeVisible();
    await page.waitForTimeout(400);
    expect(analyticsRequests, "no analytics before a consent choice").toEqual([]);

    await banner.getByRole("button", { name: "Decline" }).click();
    await expect(banner).toHaveCount(0);

    const stored = await page.evaluate(() => window.localStorage.getItem("hx-cookie-consent-v2"));
    expect(stored).toBe("declined");
    const cookies = await context.cookies();
    expect(cookies.find((cookie) => cookie.name === "hx_cookie_consent")?.value).toBe("declined");

    // Choice survives reload and navigation without any analytics requests.
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.getByRole("region", { name: "Cookies and analytics" })).toHaveCount(0);
    await page.goto("/pricing/", { waitUntil: "networkidle" });
    await expect(page.getByRole("region", { name: "Cookies and analytics" })).toHaveCount(0);
    await page.waitForTimeout(400);
    expect(analyticsRequests).toEqual([]);
  });

  test("accepting consent sends page_view and download_click events, but never for /admin", async ({
    page,
    context,
    playwright,
    baseURL,
  }) => {
    const suffix = uniqueSuffix();
    const admin = await newAdminApiContext(playwright, baseURL!, "consent-admin");
    const version = `7.${Date.now().toString().slice(-5)}.0`;
    const releaseResponse = await admin.post("/api/admin/releases/", {
      data: {
        version,
        channel: "stable",
        published: true,
        releasedAt: "2026-12-22",
        downloads: { windows: "https://downloads.example.test/consent-setup.exe" },
        changelog: `Consent download test ${suffix}`,
      },
    });
    expect(releaseResponse.status()).toBe(200);
    const releaseId = ((await releaseResponse.json()) as { release: { id: string } }).release.id;

    try {
      await setTestIp(context, "consent-accept");
      await context.route("https://downloads.example.test/**", (route) =>
        route.fulfill({ status: 200, contentType: "application/octet-stream", body: "stub" }),
      );

      const analyticsRequests: AnalyticsPayload[] = [];
      const analyticsStatuses: number[] = [];
      context.on("request", (request) => {
        const payload = analyticsPayload(request);
        if (payload) {
          analyticsRequests.push(payload);
        }
      });
      context.on("response", (response) => {
        if (response.url().includes("/api/analytics/event/")) {
          analyticsStatuses.push(response.status());
        }
      });

      await page.goto("/", { waitUntil: "networkidle" });
      const banner = page.getByRole("region", { name: "Cookies and analytics" });
      await expect(banner).toBeVisible();
      await page.waitForTimeout(300);
      expect(analyticsRequests, "accepting has not happened yet").toEqual([]);

      const acceptRequest = page.waitForRequest(
        (request) => analyticsPayload(request)?.type === "page_view",
      );
      const acceptResponse = page.waitForResponse((response) =>
        response.url().includes("/api/analytics/event/"),
      );
      await banner.getByRole("button", { name: "Accept analytics" }).click();
      expect(analyticsPayload(await acceptRequest)).toEqual({ type: "page_view", path: "/" });
      expect((await acceptResponse).status()).toBe(204);
      await expect(banner).toHaveCount(0);

      expect(
        await page.evaluate(() => window.localStorage.getItem("hx-cookie-consent-v2")),
      ).toBe("accepted");
      expect(
        (await context.cookies()).find((cookie) => cookie.name === "hx_cookie_consent")?.value,
      ).toBe("accepted");

      // Navigating to another public page sends its own page_view.
      const pricingRequest = page.waitForRequest(
        (request) => analyticsPayload(request)?.path === "/pricing/",
      );
      await page.goto("/pricing/", { waitUntil: "networkidle" });
      expect(analyticsPayload(await pricingRequest)).toEqual({ type: "page_view", path: "/pricing/" });

      // Download clicks on the product page are tracked after consent.
      await page.goto("/product/", { waitUntil: "networkidle" });
      const downloadLink = page.getByRole("link", { name: "Download for Windows" });
      await expect(downloadLink).toBeVisible();
      const downloadClickRequest = page.waitForRequest(
        (request) => analyticsPayload(request)?.type === "download_click",
      );
      // Trigger the click handler without waiting on the external download navigation.
      await downloadLink.evaluate((element) => (element as HTMLAnchorElement).click());
      expect(analyticsPayload(await downloadClickRequest)).toEqual({
        type: "download_click",
        path: "/product/",
      });

      // /admin is excluded from analytics tracking.
      const adminRequestSeen: AnalyticsPayload[] = [];
      context.on("request", (request) => {
        const payload = analyticsPayload(request);
        if (payload?.path.startsWith("/admin")) {
          adminRequestSeen.push(payload);
        }
      });
      await page.goto("/admin/", { waitUntil: "networkidle" });
      await page.waitForTimeout(500);
      expect(adminRequestSeen).toEqual([]);
      expect(analyticsRequests.some((event) => event.path.startsWith("/admin"))).toBe(false);
      expect(analyticsStatuses.every((status) => status === 204)).toBe(true);
    } finally {
      await admin.delete(`/api/admin/releases/?id=${encodeURIComponent(releaseId)}`);
      await admin.dispose();
    }
  });
});
