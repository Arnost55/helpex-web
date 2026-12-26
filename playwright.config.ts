import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { defineConfig } from "@playwright/test";
import {
  E2E_ADMIN_PASSWORD,
  E2E_ADMIN_SESSION_SECRET,
} from "./tests/e2e/env";

/**
 * Pick an ephemeral free TCP port synchronously so the Playwright webServer can
 * be started on a random loopback port (no dependency on port 3000 being free).
 */
function findFreePort(): number {
  const script = `
    const net = require("node:net");
    const server = net.createServer();
    server.unref();
    server.on("error", (error) => { console.error(error); process.exit(1); });
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      console.log(typeof address === "object" && address ? address.port : "");
      server.close();
    });
  `;
  const output = execFileSync(process.execPath, ["-e", script], {
    encoding: "utf8",
  }).trim();
  const port = Number(output);
  if (!Number.isInteger(port) || port <= 0) {
    throw new Error(`Could not allocate an ephemeral port for Playwright (got "${output}")`);
  }
  return port;
}

// Playwright evaluates the config in the runner and again in each worker, so
// reuse the port and temp DB directory through env vars once the runner has
// chosen them. A fresh run (new process) allocates a new port and temp DB.
const existingPort = Number(process.env.HELPEX_E2E_PORT);
const port =
  Number.isInteger(existingPort) && existingPort > 0 ? existingPort : findFreePort();
process.env.HELPEX_E2E_PORT = String(port);

const baseURL = `http://127.0.0.1:${port}`;

// Every run gets a fresh temp SQLite database, so tests never touch data/waitlist.sqlite3.
let dbDir = process.env.HELPEX_E2E_DB_DIR;
if (!dbDir) {
  dbDir = mkdtempSync(path.join(tmpdir(), "helpex-web-e2e-"));
  process.env.HELPEX_E2E_DB_DIR = dbDir;
}
const dbPath = path.join(dbDir, "waitlist.sqlite3");

export default defineConfig({
  testDir: "./tests/e2e",
  outputDir: "./test-results",
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  timeout: 60_000,
  reporter: process.env.CI
    ? [["github"], ["html", { open: "never" }], ["list"]]
    : [["list"], ["html", { open: "never" }]],
  // Baseline screenshot names include the host platform (e.g. home-390-win32.png).
  // Committed baselines are generated on Windows; CI runs windows-latest to match.
  snapshotPathTemplate:
    "{testDir}/__screenshots__/{testFileName}/{arg}-{platform}{ext}",
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "off",
    colorScheme: "dark",
    locale: "en-US",
    timezoneId: "UTC",
    reducedMotion: "reduce",
  },
  expect: {
    timeout: 10_000,
    toHaveScreenshot: {
      // Allow small anti-aliasing/font rasterization variance between Windows hosts.
      threshold: 0.2,
      maxDiffPixelRatio: 0.02,
      animations: "disabled",
      caret: "hide",
      scale: "css",
    },
  },
  // Keep webServer at the project level (not top-level config): project
  // webServers are torn down before globalTeardown on Windows, so the temp
  // SQLite directory can be removed after the server releases its handles.
  projects: [
    {
      name: "chromium",
      webServer: {
        // Launch `next start` directly so Playwright kills a single server tree.
        command: `node "node_modules/next/dist/bin/next" start --hostname 0.0.0.0 -p ${port}`,
        url: baseURL,
        reuseExistingServer: false,
        timeout: 120_000,
        env: {
          NEXT_TELEMETRY_DISABLED: "1",
          WAITLIST_DB_PATH: dbPath,
          ADMIN_PASSWORD: E2E_ADMIN_PASSWORD,
          ADMIN_SESSION_SECRET: E2E_ADMIN_SESSION_SECRET,
          // Keep contact email delivery disabled in tests: POST /api/contact must
          // still persist to inbox_items, and returns 503 for unconfigured email.
          RESEND_API_KEY: "",
          SITE_BASE_PATH: "",
          SITE_URL: baseURL,
        },
      },
    },
  ],
  globalTeardown: "./tests/e2e/global-teardown.ts",
});
