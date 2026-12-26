import {
  expect,
  test,
  type Page,
  type PlaywrightWorkerArgs,
} from "@playwright/test";
import {
  expectNoHorizontalOverflow,
  loginViaUi,
  newAdminApiContext,
  seedDeclinedConsent,
  setTestIp,
  waitForStablePage,
} from "./helpers";

const PUBLIC_PAGES: ReadonlyArray<{ name: string; route: string }> = [
  { name: "home", route: "/" },
  { name: "product", route: "/product/" },
  { name: "pricing", route: "/pricing/" },
  { name: "architecture", route: "/architecture/" },
  { name: "security", route: "/security/" },
  { name: "developers", route: "/developers/" },
  { name: "team", route: "/team/" },
  { name: "about", route: "/about/" },
  { name: "contact", route: "/contact/" },
];

const EMPTY_BANNER = { active: false, message: "", ctaLabel: "", ctaHref: "" };

/** Reset admin-managed site content so visual baselines start from a known state. */
async function resetSiteState(
  playwright: PlaywrightWorkerArgs["playwright"],
  baseURL: string,
): Promise<void> {
  const admin = await newAdminApiContext(playwright, baseURL, "visual-reset");
  try {
    const sitePatch = await admin.patch("/api/admin/site/", {
      data: { banner: EMPTY_BANNER, faqs: [] },
    });
    expect(sitePatch.status()).toBe(200);

    const releasesResponse = await admin.get("/api/admin/releases/");
    expect(releasesResponse.status()).toBe(200);
    const releases = ((await releasesResponse.json()) as {
      releases: Array<{ id: string }>;
    }).releases;
    for (const release of releases) {
      const removed = await admin.delete(
        `/api/admin/releases/?id=${encodeURIComponent(release.id)}`,
      );
      expect(removed.status()).toBe(200);
    }
  } finally {
    await admin.dispose();
  }
}

async function openStable(page: Page, route: string): Promise<void> {
  await page.goto(route, { waitUntil: "networkidle" });
  await waitForStablePage(page);
}

async function capturePageBaseline(
  page: Page,
  route: string,
  snapshotName: string,
): Promise<void> {
  await openStable(page, route);
  await expectNoHorizontalOverflow(page, route);
  await expect(page).toHaveScreenshot(snapshotName, { fullPage: true });
}

test.describe("390px responsive checks and screenshot baselines", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test.beforeEach(async ({ playwright, baseURL }) => {
    await resetSiteState(playwright, baseURL!);
  });

  test("no horizontal overflow at 390px across public pages and admin", async ({
    page,
    context,
  }) => {
    await setTestIp(context, "visual-overflow");
    await seedDeclinedConsent(page);

    for (const entry of PUBLIC_PAGES) {
      await openStable(page, entry.route);
      await expectNoHorizontalOverflow(page, entry.route);
    }

    await page.goto("/admin/", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "Admin sign in" })).toBeVisible();
    await expectNoHorizontalOverflow(page, "/admin/ (login)");

    await loginViaUi(page);
    await waitForStablePage(page);
    await expectNoHorizontalOverflow(page, "/admin/ (dashboard)");

    // Every mobile admin section must fit the 390px viewport.
    const sectionLabels = ["Releases", "Site", "Team", "Analytics", "Inbox", "Waitlist"];
    for (const label of sectionLabels) {
      await page.getByRole("navigation", { name: "Admin sections (mobile)" })
        .getByRole("button", { name: label, exact: true })
        .click();
      await page.waitForTimeout(250);
      await expectNoHorizontalOverflow(page, `/admin/#${label.toLowerCase()}`);
    }
  });

  for (const entry of PUBLIC_PAGES) {
    test(`${entry.name} page matches the 390px baseline`, async ({ page, context }) => {
      await setTestIp(context, `visual-${entry.name}`);
      await seedDeclinedConsent(page);
      await capturePageBaseline(page, entry.route, `${entry.name}-390.png`);
    });
  }

  test("admin login matches the 390px baseline", async ({ page, context }) => {
    await setTestIp(context, "visual-admin-login");
    await seedDeclinedConsent(page);
    await page.goto("/admin/", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "Admin sign in" })).toBeVisible();
    await waitForStablePage(page);
    await expectNoHorizontalOverflow(page, "/admin/");
    await expect(page).toHaveScreenshot("admin-login-390.png", { fullPage: true });
  });
});

test.describe("desktop screenshot baseline", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test.beforeEach(async ({ playwright, baseURL }) => {
    await resetSiteState(playwright, baseURL!);
  });

  test("home page matches the desktop baseline", async ({ page, context }) => {
    await setTestIp(context, "visual-desktop");
    await seedDeclinedConsent(page);
    await capturePageBaseline(page, "/", "home-desktop.png");
  });
});
