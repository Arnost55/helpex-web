# Deployment handoff — helpex.dev and GitHub Pages

> **Status update 2026-12-26:** the legacy static-export GitHub Pages workflow (`.github/workflows/deploy-pages.yml`) and `scripts/verify-export.mjs` / `verify:export` script were removed because the current site requires a Node.js server. CI now lives in `.github/workflows/ci.yml` with a `test` job on `windows-latest` running `npm run typecheck`, `npm run build`, and Playwright (`npm run test:e2e`), uploading the HTML report and artifacts. Production host selection remains open (DEC-3); the historical sections below are retained for context only.

> **Status update 2026-12-24:** the site now includes server API routes (`/api/contact`, `/api/waitlist`, `/api/admin/*`) backed by SQLite via `node:sqlite`. These require a Node.js deployment with a persistent disk (`npm run build && npm start`) and cannot run on a pure static export or GitHub Pages. Set `RESEND_API_KEY` for contact delivery, `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` (both required, with a long random session secret) for the `/admin` panel, and `WAITLIST_DB_PATH` to a persistent writable path.

> **Status update 2026-12-25:** public pages now read admin-managed content — banner (`/api/site/banner`), FAQs (`/api/site/faqs`), published releases (`/api/site/releases`) — and `POST /api/contact` persists submissions to the admin inbox. The static-export pipeline (`verify-export.mjs`, `out/`, GitHub Pages workflow) is superseded and no longer describes how this site builds; the production host decision is open (audit item DEC-3).

> **Status update 2026-12-06 (ARN-48, historical):** this note described `.github/workflows/deploy-pages.yml` building `out/` on pushes to `main`. **Removed as of 2026-12-26:** `npm run build` is plain `next build`, the `out/` + `verify-export.mjs` + `_headers` flow belonged to the superseded static path, and both the workflow and `verify-export.mjs` have been deleted. `scripts/apply-csp-hashes.mjs` is **not** invoked by any npm script. `public/_headers` served as the historical base template (`script-src 'self'; style-src 'self'`); GitHub Pages ignores `_headers`, so the header caveat below stands.

## Container image (GHCR)

Production container image published by `.github/workflows/docker-publish.yml`:

- **Image:** `ghcr.io/arnost55/helpex-web`
- **Triggers:** pushes to `main` and `v*` tags (publish), pull requests that touch image-relevant paths (build only, no push), and manual `workflow_dispatch`.
- **Tags:** `latest` (default branch `main` only), the branch name (`main`, or the dispatched branch on a manual run of that branch), `sha-<short>` (commit SHA), and the git tag name for `v*` tags.
- **Platforms:** `linux/amd64,linux/arm64`.

```bash
docker run -d --name helpex-web -p 3000:3000 \
  -v helpex-web-data:/app/data \
  --env-file .env \
  ghcr.io/arnost55/helpex-web:latest
```

- **Runtime env vars** (set as needed; see `.env.example`): `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `VCARD_TARGET_URL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`. `WAITLIST_DB_PATH` defaults to `/app/data/waitlist.sqlite3` inside the image; the SQLite stores are created automatically on first use.
- **Persistent volume:** mount a writable volume at `/app/data` (for example `-v helpex-web-data:/app/data`). Without it, waitlist/admin/inbox data is lost when the container is replaced. Host bind mounts must be writable by uid 1001.
- **Process:** runs as non-root `nextjs` (uid 1001, gid 1001), listens on port 3000 (`HOSTNAME=0.0.0.0`), and healthchecks `http://127.0.0.1:${PORT}/`.
- **Build args:** `SITE_BASE_PATH` (default empty) and `SITE_URL` (must be a valid origin; when unset or blank the app falls back to `https://helpex.dev` at a domain root, or `https://arnost55.github.io` when a base path is set) are baked at build time (`next build`, `output: "standalone"`), so changing them requires rebuilding the image (`--build-arg`). `SITE_URL` is not listed in `.env.example`: set it as a build arg, and do not pass a blank runtime `SITE_URL` (the layout passes it to `new URL()`).
- **GHCR visibility:** new packages default to private. Set the package visibility to public in the repository/package settings if the image should be pullable without authentication (or link the package to the repository).
- Docker CLI is not installed on the current development machine; the first real image build happens in GitHub Actions (or on any machine with Docker).

## GitHub Pages (removed 2026-12-26)

The legacy `.github/workflows/deploy-pages.yml` workflow was removed. It previously built and published `out/` whenever a commit reached `main` and could be started manually from **Actions** using **Build and deploy HelpeX website → Run workflow**; its deployment job exposed the published URL under **Settings → Pages**.

For the default project-site URL (`https://<owner>.github.io/<repository>/`), the workflow builds with `SITE_BASE_PATH=/<repository-name>` so generated routes and assets resolve below the repository path. In repository settings, set **Build and deployment → Source** to **GitHub Actions** if GitHub has not selected it automatically.

If attaching `helpex.dev` directly to GitHub Pages, change the workflow build’s `SITE_BASE_PATH` to an empty value and configure the custom domain in Pages settings. Review existing DNS records before any cutover; this sprint did not change DNS. This Pages workflow is public deployment once enabled, so review the content before its first run.

GitHub Pages does not apply the `_headers` file as response-header configuration. The static output includes it, but Pages serves static files without those custom Cloudflare-style headers. Use a hosting layer that supports response headers if the CSP and other `_headers` directives are required.

## Alternative: Cloudflare Pages

**Superseded for the live feature set (2026-12-25)** — a pure static export runs only the marketing pages and drops all server API routes (waitlist, admin, contact, analytics), so it cannot host the current site. If a static marketing mirror without `/admin` is desired, the historical flow was: build output `out/`... the `out/_headers` + per-route CSP hashes applied to the fallback `/*` rule (Cloudflare detach rules `! Content-Security-Policy`). Treat host selection as an open deployment decision (audit item DEC-3); Do not use `out/` before a fresh `next build` with the Node-server pipeline.

1. Connect the website source to a Cloudflare Pages project, or upload the `out/` directory using Direct Upload.
2. For a Git-connected build, use `npm run build` and output directory `out`.
3. Open the Pages preview URL and check the navigation, concept interactions, contact email, response headers, and mobile layout.
4. Add `helpex.dev` as a custom domain in the Pages project only after publication approval.
5. Review the existing apex DNS records before changing them. This sprint did not modify DNS.
6. Confirm HTTPS is active for the custom domain before sharing the URL publicly.

## Runtime and data

- **Server required (2026-12-25):** the site runs on a Node.js server with a persistent disk — SQLite stores (waitlist, releases, site settings, team, inbox, site events) under `WAITLIST_DB_PATH` (default `data/waitlist.sqlite3`), plus `/api` route handlers for waitlist, contact, analytics, admin, and public `/api/site/*` reads. Static hosting (GitHub Pages / pure Cloudflare Pages export) cannot run these routes.
- Contact is a validation + rate-limited `POST /api/contact` that persists to the admin inbox (`inbox_items`) and delivers via Resend (`RESEND_API_KEY`); the direct `mailto:` address is shown as a fallback when delivery is not configured.
- The interactive product views are local simulations and do not reach HelpeX services. Admin-authored banner/FAQ/release content surfaces through the public `/api/site/*` routes.

## Preview and publication

No public deployment, domain attachment, or DNS edit was performed in this sprint. Higgsfield's deploy action publishes a live public site and does not provide a separate preview deployment; it was not used.
