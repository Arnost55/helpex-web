import { test, expect } from "@playwright/test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

test.describe("server store unit regressions", () => {
  test("audit-event limit clamp rejects NaN/Infinity and caps at 100", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "helpex-store-unit-"));
    process.env.WAITLIST_DB_PATH = path.join(dir, "waitlist.sqlite3");
    try {
      const store = await import("../../lib/waitlist-store");
      expect(() => store.listAuditEvents(Number.NaN)).not.toThrow();
      expect(store.listAuditEvents(Number.NaN)).toEqual([]);
      expect(store.listAuditEvents(Number.POSITIVE_INFINITY)).toEqual([]);
      for (let i = 0; i < 105; i += 1) {
        store.addAuditEvent("logout", null, `row-${i}`);
      }
      expect(store.listAuditEvents(Number.NaN)).toHaveLength(10);
      expect(store.listAuditEvents(500)).toHaveLength(100);
      expect(store.listAuditEvents(2)).toHaveLength(2);
    } finally {
      delete process.env.WAITLIST_DB_PATH;
    }
  });
});
