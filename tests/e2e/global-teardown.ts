import { rmSync } from "node:fs";

/** Remove the isolated temp SQLite directory created for this Playwright run. */
export default async function globalTeardown(): Promise<void> {
  const dir = process.env.HELPEX_E2E_DB_DIR;
  if (!dir) {
    return;
  }
  // On Windows the SQLite WAL/SHM handles can outlive the killed server
  // process for a moment, so retry the removal briefly before giving up.
  for (let attempt = 1; attempt <= 20; attempt += 1) {
    try {
      rmSync(dir, { recursive: true, force: true });
      return;
    } catch (error) {
      if (attempt === 20) {
        console.warn(
          `[e2e] Could not remove temp DB directory ${dir}: ${String(error)}`,
        );
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
}
