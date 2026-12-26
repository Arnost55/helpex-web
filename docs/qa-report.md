# QA report

> **Status update 2026-12-26 (ARN-87):** automated Playwright coverage and visual baselines now exist in `tests/e2e/`. `npm run typecheck`, `npm run build`, and `npm run test:e2e` pass locally on Windows (`win32`, 23 tests). CI moved to `.github/workflows/ci.yml` (`test` job on `windows-latest`: typecheck, build, Playwright); the static GitHub Pages workflow and `verify:export` script were removed. The 2026-12-06 record below is retained as historical context.

## Automated e2e and visual QA (2026-12-26)

- `tests/e2e/admin.spec.ts` - unauthenticated admin APIs return 401; login/session persistence/sign-out via UI and API; same-origin enforcement.
- `tests/e2e/waitlist.spec.ts` - public signup, admin status/notes CRUD, CSV export with formula-injection escaping, soft delete/restore, and UI status update + CSV download.
- `tests/e2e/public-content.spec.ts` - admin-managed banner/FAQ/published release render publicly while drafts stay hidden; cleanup restores defaults.
- `tests/e2e/contact.spec.ts` - contact persists to inbox before email delivery (503 with `RESEND_API_KEY` blanked), admin inbox triage (read/resolve/reopen/delete), and 429 + `Retry-After` per client IP for contact, waitlist, and login.
- `tests/e2e/consent.spec.ts` - no analytics before consent; declining persists and blocks all analytics; accepting sends `page_view` and `download_click`; `/admin` is never tracked.
- `tests/e2e/visual.spec.ts` - no horizontal overflow at 390px across public pages and every admin section; 390px baselines for public pages/admin login and a 1440px home baseline in `tests/e2e/__screenshots__/`.
- Test server runs the production build (`next start`) on an ephemeral port against a fresh temp SQLite DB; `RESEND_API_KEY` is blanked so no real email is sent.

## Legacy checks (2026-12-06, static export record)

> **Status update 2026-12-06:** the checks below are the original sprint record and were not re-run in the documentation pass. Since then, `public/_headers` was tightened in the working tree (CSP `script-src`/`style-src` `'self'` only, `'unsafe-inline'` removed — see `security-review.md`). The GitHub Pages workflow was removed on 2026-12-26; browser/Lighthouse/production-header verification below is historical.

### Completed checks (historical)

- `npm run build` — passed. Next.js generated a static export for all requested pages.
- `npm run verify:export` — passed at the time. Checked 10 generated HTML pages, 16 internal routes/assets, required route files, robots, sitemap, headers, page titles/descriptions, and absence of external script hosts. No failures. (Removed 2026-12-26.)
- `npx tsc --noEmit` — passed.
- `npm audit --omit=dev` — passed with 0 production dependency vulnerabilities at the time of the run.

### Not completed / still open

- Lighthouse was not run, so no performance/accessibility/SEO score is claimed.
- Production-host response headers and the custom-domain flow remain unverified because no public deployment or DNS edit was performed.
- Playwright e2e runs in CI on `windows-latest`; whether the workflow passes on GitHub Actions is unverified until the branch is pushed/opened as a PR.

## Follow-up before publication

1. Review the deployed production host (DEC-3) and verify all page layouts and interactions at desktop and 390 px mobile widths.
2. Run Lighthouse on the preview and address any score below the target.
3. Verify the deployed response headers and the email handoff on the actual custom-domain HTTPS origin with a real `RESEND_API_KEY`.
4. Review the approved latest Figma frames when the file can be located, then tune the provisional Graphite + Sage implementation against them.
