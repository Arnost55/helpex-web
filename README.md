# HelpeX public website

Standalone Next.js + TypeScript static website for HelpeX. The project originally used the saved Graphite + Sage theme board as a provisional reference because the newer Figma frames were not discoverable through the connected Figma tools during that sprint; the shipped CSS has since diverged from those board values (see Design tokens).

## Design tokens

Tokens are centralized in `app/globals.css`. Verified against the live file on 2026-12-23 (ARN-30), the `@theme` values are: `--color-hx-bg: #111110`, `--color-hx-surface: #181816`, `--color-hx-surface-hover: #1f1f1c`, `--color-hx-surface-deep: #141412`, `--color-hx-border: #2a2a27`, `--color-hx-border-hover: #44443f`, `--color-hx-border-strong: #6b6b64`, `--color-hx-ink: #f4f3ef`, `--color-hx-muted: #9a9993`, `--color-hx-amber: #d97706`, `--color-hx-amber-hover: #ea8a1a`, `--color-hx-green: #4cc38a`, `--color-hx-rust: #e5484d`, and `--color-hx-rust-bright: #e5484d`. Display type is Space Grotesk; body and mono type are Geist and Geist Mono. The earlier Graphite + Sage board values and the legacy blue `@layer legacy` stylesheet have been removed.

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

## Waitlist and admin panel

The landing page includes a waitlist form backed by `POST /api/waitlist`. Entries are stored in SQLite using Node's built-in `node:sqlite` (requires Node 22.13+ or newer) at `WAITLIST_DB_PATH` (default `data/waitlist.sqlite3`).

`/admin` is a monochrome, standalone admin dashboard for the public marketing site (sidebar navigation, no marketing chrome). It requires admin sign-in (`ADMIN_PASSWORD` + `ADMIN_SESSION_SECRET`) through the existing `/api/admin/login` session flow, with sign-out in the sidebar and mobile header.

- **Waitlist & leads** — status/source/search filters, `new` / `invited` / `archived` toggle, one-click CSV export (local mock state).
- **Releases & changelog** — create/edit/delete entries, `stable` / `beta` channel, OS download URLs, markdown preview, draft/live toggle (local mock state).
- **Site controls** — announcement banner switch + preview, FAQ CRUD list (local mock state).
- **Team profiles** — real, persisted CRUD via `/api/admin/team/` and SQLite `team_members`: name, role, focus, quote, location, email, vCard URL, and profile photo upload (file picker, 2 MB max, stored as a data URL); initials fall back when no photo. Public `/team/` reads the same DB (seeded once from `lib/team-data.ts`) and renders the photo plus quote block.
- **Analytics** — real server-side metric cards with minimal bars (page views, download clicks by OS, waitlist conversion, vCard QR scans).
- **Contact & bug inbox** — expandable triage messages with one-click mark resolved (local mock state).

Existing server API routes (`/api/waitlist`, `/api/admin/*`) and the SQLite store remain in the repo; team profiles and analytics are already wired, while the other editors are still mock state. They require a Node.js deployment with a persistent disk (`npm run build && npm start`) and do not work on static hosting or GitHub Pages.

## Analytics and cookies

`/admin` Analytics now reads real anonymous aggregates from the same SQLite DB (`site_events`): page views, download clicks by OS, waitlist signups vs page views, and `/vcard` QR scans.

- Client tracking (`components/analytics-tracker.tsx`) sends page-view and download-click events to `POST /api/analytics/event` only after the cookie banner consent is accepted. Consent is stored in the `hx_cookie_consent` cookie and local storage; declining disables client tracking.
- Download clicks are detected on links with `download` / `data-hx-download`, `downloads.*` hosts, or `/downloads/` / `/releases/` paths; the server derives OS from the user-agent.
- `GET /vcard` records a QR scan and 302-redirects to the existing contact card at `https://contacts.helpex.dev/arnost.vcf` (repo: `HelpeX-dev/contacts`). QR codes should point at `https://helpex.dev/vcard/` so scans are counted. Override the target with `VCARD_TARGET_URL` if needed.
- No identifiers, IP addresses, or third-party analytics scripts are stored.

## Rate limits and user dashboard mockup

- All API routes are rate-limited per client IP via `lib/api-rate-limit.ts` / `lib/rate-limit.ts` (contact, waitlist, analytics events, login, logout, session, admin team/waitlist/export/restore, and `/vcard`), returning 429 with `Retry-After` and `Cache-Control: no-store`.
- `/dashboard/` is a noindex mockup preview of the signed-in user dashboard (overview, early access/invite, downloads, account) using a mock Clerk-shaped user from `lib/user-dashboard-mock.ts`. It demonstrates mock signed-in/signed-out states and requires no Clerk dependency yet; swap the mock boundary and user data for Clerk's `useUser` / `SignedIn` / `UserButton` when keys are added. Linked from the login/register auth notice modal.

## Deploy to Cloudflare Pages

1. Create a Cloudflare Pages project from this source.
2. Set the build command to `npm run build` and output directory to `out`.
3. Preview the project URL and verify the contact email and page metadata.
4. Add `helpex.dev` as a custom domain only after the site owner approves production publication.
5. Keep DNS changes separate from source deployment and check current records before changing them.

The interactive architecture map and permission matrix are illustrative concept views. Product lifecycle and workspace mockups have been removed. First-party, consent-gated anonymous analytics is connected server-side; no model, MCP server, approval backend, or third-party tracking script is connected.
