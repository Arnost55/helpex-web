# HelpeX public website

Next.js + TypeScript website for HelpeX: public marketing pages, waitlist, team page, consent-gated analytics, admin and user-dashboard surfaces, and server API routes. The shipped CSS diverged from the original Graphite + Sage reference board.

## UI and design system

See [`docs/design-system.md`](docs/design-system.md) for the full "what has what" map: color/type/motion tokens, `hx-*` utility classes, component inventory, per-route surface map, admin monochrome primitives, user-dashboard mockup, and responsive/accessibility/motion rules.

## Design tokens

Tokens are centralized in `app/globals.css` (verified against the live file on 2026-12-25). Core dark defaults: `--color-hx-bg: #0e0e0f`, `--color-hx-paper: #141416`, `--color-hx-surface: #17171a`, `--color-hx-surface-subtle: #1c1c20`, `--color-hx-surface-hover: #222227`, `--color-hx-surface-elevated: #202025`, `--color-hx-surface-deep: #141416`, `--color-hx-void: #09090b`, `--color-hx-ink: #f4f3ef`, `--color-hx-ink-secondary: #b4b3ac`, `--color-hx-muted: #8f8e88`, `--color-hx-border: rgb(255 255 255 / 0.08)`, `--color-hx-border-hover: rgb(255 255 255 / 0.16)`, `--color-hx-border-strong: rgb(255 255 255 / 0.28)`, `--color-hx-amber: #e59a34`, `--color-hx-amber-soft: rgb(229 154 52 / 0.13)`, `--color-hx-green: #4cc38a`, `--color-hx-rust: #ef645c`. Light overrides live in `[data-theme="light"]` (`--color-hx-bg: #f7f6f2`, `--color-hx-ink: #141413`, `--color-hx-amber: #c26a0c`, and matching soft fills) — full dark/light tables are in `docs/design-system.md`. Display type is Space Grotesk; body and mono type are Geist and Geist Mono.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

The production build is `npm run build` and the server starts with `npm start`. The API routes (`/api/contact`, `/api/waitlist`, `/api/admin/*`) require a Node.js runtime and are not compatible with static export. Read `docs/content-and-claims.md`, `docs/security-review.md`, and `docs/deployment.md` for the implementation boundary and handoff.

## Tests

```bash
npm run typecheck
npm run build
npm run test:e2e
```

Playwright e2e tests live in `tests/e2e/` and run against the production server (`next start`) on an ephemeral port with a fresh temporary SQLite database (`WAITLIST_DB_PATH`) and test-only admin credentials. `RESEND_API_KEY` is blanked for the test server, so contact submissions persist to the admin inbox and return 503 without sending email.

Visual baselines live in `tests/e2e/__screenshots__/` and include the host platform (`win32`) in their filenames. Regenerate them with `npm run test:e2e:update` on Windows when intentional UI changes occur. `.github/workflows/ci.yml` runs `typecheck`, `build`, and Playwright in its `test` job on `windows-latest` and uploads the HTML report and test artifacts.

## Waitlist and admin panel

The landing page includes a waitlist form backed by `POST /api/waitlist`. Entries are stored in SQLite using Node's built-in `node:sqlite` (requires Node 22.13+ or newer) at `WAITLIST_DB_PATH` (default `data/waitlist.sqlite3`).

`/admin` is a monochrome, standalone admin dashboard for the public marketing site (sidebar navigation, no marketing chrome). It requires admin sign-in (`ADMIN_PASSWORD` + `ADMIN_SESSION_SECRET`) through the existing `/api/admin/login` session flow, with sign-out in the sidebar and mobile header.

- **Waitlist & leads** — status/source/search filters, `new` / `invited` / `archived` toggle, one-click CSV export (live, SQLite-backed).
- **Releases & changelog** — create/edit/delete entries, `stable` / `beta` channel, OS download URLs, markdown preview, draft/live toggle (live, SQLite-backed; published entries render on `/product`).
- **Site controls** — announcement banner switch + preview, FAQ CRUD list (live, SQLite-backed; a published banner renders site-wide, FAQs render on `/pricing`).
- **Team profiles** — real, persisted CRUD via `/api/admin/team/` and SQLite `team_members`: name, role, focus, quote, location, email, vCard URL, and profile photo upload (file picker, 2 MB max, stored as a data URL); initials fall back when no photo. Public `/team/` reads the same DB (seeded once from `lib/team-data.ts`) and renders the photo plus quote block.
- **Analytics** — real server-side metric cards with minimal bars (page views, download clicks by OS, waitlist conversion, vCard QR scans).
- **Contact & bug inbox** — expandable triage messages with one-click mark resolved (live, SQLite-backed; public contact submissions persist here).

All admin sections, team profiles, and analytics are wired to live SQLite-backed APIs. As of 2026-12-25 the public pages also consume admin data: banner → `components/announcement-banner.tsx`, FAQs → `components/faq-list.tsx` on `/pricing`, published releases → `components/subpages/release-tabs.tsx` on `/product`, and `POST /api/contact` persists submissions to the admin inbox. These require a Node.js deployment with a persistent disk (`npm run build && npm start`) and do not work on static hosting or GitHub Pages.

## Analytics and cookies

`/admin` Analytics now reads real anonymous aggregates from the same SQLite DB (`site_events`): page views, download clicks by OS, waitlist signups vs page views, and `/vcard` QR scans.

- Client tracking (`components/analytics-tracker.tsx`) sends page-view and download-click events to `POST /api/analytics/event` only after the cookie banner consent is accepted. Consent is stored in the `hx_cookie_consent` cookie and local storage; declining disables client tracking.
- Download clicks are detected on links with `download` / `data-hx-download`, `downloads.*` hosts, or `/downloads/` / `/releases/` paths; the server derives OS from the user-agent.
- `GET /vcard` records a QR scan and 302-redirects to the existing contact card at `https://contacts.helpex.dev/arnost.vcf` (repo: `HelpeX-dev/contacts`). QR codes should point at `https://helpex.dev/vcard/` so scans are counted. Override the target with `VCARD_TARGET_URL` if needed.
- No identifiers, IP addresses, or third-party analytics scripts are stored.

## Rate limits and user dashboard mockup

- All API routes are rate-limited per client IP via `lib/api-rate-limit.ts` / `lib/rate-limit.ts` (contact, waitlist, analytics events, login, logout, session, admin team/waitlist/export/restore, and `/vcard`), returning 429 with `Retry-After` and `Cache-Control: no-store`.
- `/dashboard/` is a noindex mockup preview of the signed-in user dashboard (overview, early access/invite, downloads, account) using a mock Clerk-shaped user from `lib/user-dashboard-mock.ts`. It demonstrates mock signed-in/signed-out states and requires no Clerk dependency yet; swap the mock boundary and user data for Clerk's `useUser` / `SignedIn` / `UserButton` when keys are added. Linked from the login/register auth notice modal.

## Deploy

> **2026-12-25:** the live feature set (API routes, SQLite stores, admin dashboard) requires a **Node.js server with a persistent disk** — it does not run on a pure static export, GitHub Pages, or a static Cloudflare Pages upload. See `docs/deployment.md`; the production host decision is open (audit item DEC-3). The static-export GitHub Pages workflow (`deploy-pages.yml`), `verify:export` check, and static `out/` deployment flow were removed; CI now runs typecheck, build, and Playwright in `.github/workflows/ci.yml`.

### Container image

A production image is published to GHCR at `ghcr.io/arnost55/helpex-web` (tags `latest`, `main`, `sha-<short>`, and `v*` git tags; `linux/amd64` + `linux/arm64`) by `.github/workflows/docker-publish.yml`:

```bash
docker run -d --name helpex-web -p 3000:3000 \
  -v helpex-web-data:/app/data \
  --env-file .env \
  ghcr.io/arnost55/helpex-web:latest
```

The container runs as non-root uid 1001 on port 3000, defaults `WAITLIST_DB_PATH` to `/app/data/waitlist.sqlite3`, and requires a persistent volume at `/app/data`. It accepts runtime env vars from `.env.example` (for example `ADMIN_PASSWORD` + `ADMIN_SESSION_SECRET` to enable `/admin`, and the Resend settings for contact email); see `docs/deployment.md` for the full container reference.

The interactive architecture map and permission matrix are illustrative concept views. Product lifecycle and workspace mockups have been removed. First-party, consent-gated anonymous analytics is connected server-side; no model, MCP server, approval backend, or third-party tracking script is connected.
