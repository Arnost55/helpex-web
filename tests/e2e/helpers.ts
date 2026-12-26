import {
  expect,
  type APIRequestContext,
  type BrowserContext,
  type Page,
  type PlaywrightWorkerArgs,
} from "@playwright/test";

type Playwright = PlaywrightWorkerArgs["playwright"];
import { E2E_ADMIN_PASSWORD } from "./env";

let counter = 0;

/** Unique suffix for test data so tests never collide in the shared temp DB. */
export function uniqueSuffix(): string {
  counter += 1;
  return `${Date.now().toString(36)}-${process.pid}-${counter}`;
}

/**
 * Unique client-IP bucket for the in-memory rate limiter. The app's
 * getClientIp() trusts the last x-forwarded-for hop, so giving each test its
 * own value isolates rate-limit buckets without changing production code.
 */
export function uniqueIp(label: string): string {
  counter += 1;
  return `${label}-${process.pid}-${Date.now()}-${counter}`;
}

export async function setTestIp(context: BrowserContext, label: string): Promise<void> {
  await context.setExtraHTTPHeaders({ "x-forwarded-for": uniqueIp(label) });
}

/**
 * Pre-seed the consent choice so public pages do not render the cookie banner
 * (which would overlay screenshots and emit analytics after accepting).
 */
export async function seedDeclinedConsent(page: Page): Promise<void> {
  await page.addInitScript(() => {
    window.localStorage.setItem("hx-cookie-consent-v2", "declined");
  });
}

export async function newApiContext(
  playwright: Playwright,
  baseURL: string,
  label: string,
): Promise<APIRequestContext> {
  return playwright.request.newContext({
    baseURL,
    extraHTTPHeaders: {
      "x-forwarded-for": uniqueIp(label),
      accept: "application/json",
    },
  });
}

export async function loginAdminApi(api: APIRequestContext): Promise<void> {
  const response = await api.post("/api/admin/login/", {
    data: { password: E2E_ADMIN_PASSWORD },
  });
  const body = await response.text();
  expect(response.status(), `admin login failed: ${body}`).toBe(200);
  expect(JSON.parse(body)).toEqual({ ok: true });
}

export async function newAdminApiContext(
  playwright: Playwright,
  baseURL: string,
  label: string,
): Promise<APIRequestContext> {
  const api = await newApiContext(playwright, baseURL, label);
  await loginAdminApi(api);
  return api;
}

export async function loginViaUi(page: Page): Promise<void> {
  await page.goto("/admin/");
  await expect(page.getByRole("heading", { name: "Admin sign in" })).toBeVisible();
  await page.getByLabel("Admin password").fill(E2E_ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Waitlist signups" })).toBeVisible();
}

/**
 * Fails when the document can scroll horizontally at the current viewport.
 * Inner scroll containers (tables/tabs) are allowed to scroll; the page itself
 * must not overflow.
 */
export async function expectNoHorizontalOverflow(page: Page, label: string): Promise<void> {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(
    metrics.scrollWidth,
    `${label}: horizontal overflow at ${metrics.clientWidth}px viewport (scrollWidth=${metrics.scrollWidth})`,
  ).toBeLessThanOrEqual(metrics.clientWidth + 1);
}

/** Wait until fonts and eager images are settled so screenshots are deterministic. */
export async function waitForStablePage(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const delay = (ms: number) =>
      new Promise<void>((resolve) => {
        setTimeout(resolve, ms);
      });

    // Lazy-loaded images below the fold may never fetch until scrolled, and
    // document.fonts can stay pending, so never wait unbounded on either.
    await Promise.race([document.fonts.ready.then(() => undefined), delay(3_000)]);

    const pendingImages = Array.from(document.images).filter(
      (image) => image.loading !== "lazy" && !image.complete,
    );
    await Promise.race([
      Promise.all(
        pendingImages.map(
          (image) =>
            new Promise<void>((resolve) => {
              image.addEventListener("load", () => resolve(), { once: true });
              image.addEventListener("error", () => resolve(), { once: true });
            }),
        ),
      ),
      delay(5_000),
    ]);
  });
  await page.waitForTimeout(150);
}
