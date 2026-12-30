import { expect, test } from "@playwright/test";
import {
  loginViaUi,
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

  test("rejects malformed site payloads and preserves release dates on edit", async ({
    playwright,
    baseURL,
  }) => {
    const suffix = uniqueSuffix();
    const admin = await newAdminApiContext(playwright, baseURL!, "content-validation-admin");
    const marker = `should-not-save-${suffix}`;

    const badBanner = await admin.patch("/api/admin/site/", {
      data: { banner: { active: "yes", message: marker } },
    });
    expect(badBanner.status()).toBe(400);
    const badFaqShape = await admin.patch("/api/admin/site/", {
      data: { banner: { active: true, message: marker }, faqs: "not-an-array" },
    });
    expect(badFaqShape.status()).toBe(400);
    const badFaqEntry = await admin.patch("/api/admin/site/", {
      data: {
        banner: { active: true, message: marker },
        faqs: [{ id: `faq-${suffix}`, question: "Q", answer: "" }],
      },
    });
    expect(badFaqEntry.status()).toBe(400);
    const duplicateFaqs = await admin.patch("/api/admin/site/", {
      data: {
        faqs: [
          { id: "dup", question: "Q1", answer: "A1" },
          { id: "dup", question: "Q2", answer: "A2" },
        ],
      },
    });
    expect(duplicateFaqs.status()).toBe(400);

    // Failed validation must not have mutated the banner.
    const site = await admin.get("/api/admin/site/");
    expect(site.status()).toBe(200);
    const siteBody = (await site.json()) as { banner: { message: string } };
    expect(siteBody.banner.message).not.toBe(marker);

    const version = `8.${Date.now().toString().slice(-5)}.0`;
    const created = await admin.post("/api/admin/releases/", {
      data: {
        version,
        channel: "beta",
        published: false,
        releasedAt: "2025-01-02",
        downloads: {},
        changelog: "Original release date test",
      },
    });
    expect(created.status()).toBe(200);
    const release = ((await created.json()) as { release: { id: string } }).release;

    const edited = await admin.patch("/api/admin/releases/", {
      data: { id: release.id, version: `${version}-edited`, changelog: "Updated" },
    });
    expect(edited.status()).toBe(200);
    const releases = await admin.get("/api/admin/releases/");
    const editedRelease = ((await releases.json()) as {
      releases: Array<{ id: string; releasedAt: string; version: string }>;
    }).releases.find((entry) => entry.id === release.id);
    expect(editedRelease).toMatchObject({
      version: `${version}-edited`,
      releasedAt: "2025-01-02",
    });
    expect((await admin.delete(`/api/admin/releases/?id=${encodeURIComponent(release.id)}`)).status()).toBe(200);
    await admin.dispose();
  });

  test("editing a release in admin UI preserves original release date", async ({
    page,
    context,
    playwright,
    baseURL,
  }) => {
    const admin = await newAdminApiContext(playwright, baseURL!, "release-date-admin");
    const version = `5.${Date.now().toString().slice(-5)}.0`;
    const created = await admin.post("/api/admin/releases/", {
      data: {
        version,
        channel: "beta",
        published: false,
        releasedAt: "2024-05-06",
        downloads: {},
        changelog: "Original date UI test",
      },
    });
    expect(created.status()).toBe(200);
    const release = ((await created.json()) as { release: { id: string } }).release;

    await setTestIp(context, "release-date-ui");
    await seedDeclinedConsent(page);
    await loginViaUi(page);
    await page.locator("aside").getByRole("button", { name: "Releases & changelog" }).click();
    const section = page.locator('section[aria-label="Releases and changelog"]');
    await expect(section.getByRole("heading", { name: `v${version}` })).toBeVisible();
    await section.getByRole("button", { name: `Edit release ${version}` }).click();
    await section.getByLabel("Version").fill(`${version}-edited`);
    const patchPromise = page.waitForResponse(
      (response) =>
        response.url().includes("/api/admin/releases/") &&
        response.request().method() === "PATCH",
    );
    await section.getByRole("button", { name: "Save release" }).click();
    expect((await patchPromise).status()).toBe(200);
    const releases = await admin.get("/api/admin/releases/");
    const edited = ((await releases.json()) as {
      releases: Array<{ id: string; version: string; releasedAt: string }>;
    }).releases.find((entry) => entry.id === release.id);
    expect(edited).toMatchObject({ version: `${version}-edited`, releasedAt: "2024-05-06" });
    expect(
      (await admin.delete(`/api/admin/releases/?id=${encodeURIComponent(release.id)}`)).status(),
    ).toBe(200);
    await admin.dispose();
  });

  test("failed site save reverts the optimistic banner toggle", async ({
    page,
    context,
    playwright,
    baseURL,
  }) => {
    const admin = await newAdminApiContext(playwright, baseURL!, "content-rollback-admin");
    expect(
      (
        await admin.patch("/api/admin/site/", {
          data: { banner: { active: false, message: "", ctaLabel: "", ctaHref: "" } },
        })
      ).status(),
    ).toBe(200);
    await setTestIp(context, "content-rollback-ui");
    await loginViaUi(page);
    await page.locator("aside").getByRole("button", { name: "Site controls" }).click();
    const toggle = page.getByRole("switch", { name: "Announcement banner active" });
    await expect(toggle).toBeVisible();

    await page.route("**/api/admin/site/", async (route) => {
      if (route.request().method() === "PATCH") {
        await route.fulfill({
          status: 500,
          contentType: "application/json",
          body: JSON.stringify({ error: "Simulated save failure" }),
        });
        return;
      }
      await route.continue();
    });

    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await toggle.click();
    await expect(page.getByText("Simulated save failure")).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await page.unroute("**/api/admin/site/");
    await admin.dispose();
  });
});
