import { expect, test } from "@playwright/test";
import {
  newAdminApiContext,
  newApiContext,
  seedDeclinedConsent,
  setTestIp,
  uniqueSuffix,
} from "./helpers";

test.describe("published releases, banner, and FAQ rendering", () => {
  test("admin-managed content renders on public pages and stays live", async ({
    page,
    context,
    playwright,
    baseURL,
  }) => {
    const suffix = uniqueSuffix();
    const admin = await newAdminApiContext(playwright, baseURL!, "content-admin");
    const anon = await newApiContext(playwright, baseURL!, "content-anon");
    await setTestIp(context, "content-ui");
    await seedDeclinedConsent(page);

    const banner = {
      active: true,
      message: `E2E announcement ${suffix}`,
      ctaLabel: "Talk to us",
      ctaHref: "/contact/",
    };
    const faq = {
      id: `faq-${suffix}`,
      question: `E2E question ${suffix}?`,
      answer: `E2E answer ${suffix}.`,
    };
    const version = `9.${Date.now().toString().slice(-5)}.0`;
    const draftVersion = `0.0.0-draft-${suffix}`;

    // Configure live content through the admin APIs.
    const sitePatch = await admin.patch("/api/admin/site/", {
      data: { banner, faqs: [faq] },
    });
    expect(sitePatch.status()).toBe(200);
    expect(sitePatch.headers()["cache-control"]).toBe("no-store");
    expect(await sitePatch.json()).toEqual({ ok: true });

    const publishedCreate = await admin.post("/api/admin/releases/", {
      data: {
        version,
        channel: "stable",
        published: true,
        releasedAt: "2026-12-20",
        downloads: {
          windows: "https://downloads.example.test/helpex-win.exe",
          macos: "https://downloads.example.test/helpex-mac.dmg",
        },
        changelog: `# HelpeX v${version}\n- E2E changelog bullet ${suffix}`,
      },
    });
    expect(publishedCreate.status()).toBe(200);
    const publishedRelease = ((await publishedCreate.json()) as { release: { id: string } }).release;
    expect(publishedRelease.id).toMatch(/^rel-/);

    const draftCreate = await admin.post("/api/admin/releases/", {
      data: {
        version: draftVersion,
        channel: "beta",
        published: false,
        releasedAt: "2026-12-21",
        downloads: {},
        changelog: "Draft release - must never appear publicly.",
      },
    });
    expect(draftCreate.status()).toBe(200);
    const draftRelease = ((await draftCreate.json()) as { release: { id: string } }).release;

    // Public read APIs are no-store and expose only published releases.
    const bannerApi = await anon.get("/api/site/banner/");
    expect(bannerApi.status()).toBe(200);
    expect(bannerApi.headers()["cache-control"]).toBe("no-store");
    expect(await bannerApi.json()).toEqual({ banner });

    const faqsApi = await anon.get("/api/site/faqs/");
    expect(faqsApi.status()).toBe(200);
    expect(faqsApi.headers()["cache-control"]).toBe("no-store");
    expect((await faqsApi.json()) as { faqs: unknown[] }).toEqual({ faqs: [faq] });

    const releasesApi = await anon.get("/api/site/releases/");
    expect(releasesApi.status()).toBe(200);
    expect(releasesApi.headers()["cache-control"]).toBe("no-store");
    const publicReleases = ((await releasesApi.json()) as {
      releases: Array<{ id: string; version: string }>;
    }).releases;
    expect(publicReleases.some((release) => release.id === publishedRelease.id)).toBe(true);
    expect(publicReleases.some((release) => release.id === draftRelease.id)).toBe(false);

    // Public rendering: banner is site-wide.
    await page.goto("/");
    const announcement = page.getByRole("region", { name: "Announcement" });
    await expect(announcement).toBeVisible();
    await expect(announcement).toContainText(banner.message);
    const cta = announcement.getByRole("link", { name: "Talk to us" });
    await expect(cta).toHaveAttribute("href", "/contact/");

    // Public rendering: admin FAQs replace the built-in fallback on /pricing.
    await page.goto("/pricing/");
    await expect(page.getByText(faq.question, { exact: true })).toBeVisible();
    await expect(page.getByText(faq.answer, { exact: true })).toBeVisible();
    await expect(page.getByText("Why aren't prices final yet?", { exact: true })).toHaveCount(0);

    // Public rendering: published release with download links + changelog; draft hidden.
    await page.goto("/product/");
    await expect(page.getByText(`Latest release v${version} published`)).toBeVisible();
    const windowsDownload = page.getByRole("link", { name: "Download for Windows" });
    await expect(windowsDownload).toBeVisible();
    await expect(windowsDownload).toHaveAttribute(
      "href",
      "https://downloads.example.test/helpex-win.exe",
    );
    await expect(page.getByText(`E2E changelog bullet ${suffix}`)).toBeVisible();
    await expect(page.getByText(`v${draftVersion}`)).toHaveCount(0);

    // Clear admin content and confirm public pages read the live state again.
    const cleanupPatch = await admin.patch("/api/admin/site/", {
      data: { banner: { active: false, message: "", ctaLabel: "", ctaHref: "" }, faqs: [] },
    });
    expect(cleanupPatch.status()).toBe(200);
    for (const release of [publishedRelease, draftRelease]) {
      const removed = await admin.delete(`/api/admin/releases/?id=${encodeURIComponent(release.id)}`);
      expect(removed.status()).toBe(200);
    }

    await page.goto("/");
    await expect(page.getByRole("region", { name: "Announcement" })).toHaveCount(0);
    await page.goto("/pricing/");
    await expect(page.getByText("Why aren't prices final yet?", { exact: true })).toBeVisible();
    await page.goto("/product/");
    await expect(page.getByText("No public installer or checksum yet")).toBeVisible();

    await anon.dispose();
    await admin.dispose();
  });
});
