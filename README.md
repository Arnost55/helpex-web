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

The static export is written to `out/`. It can be served from Cloudflare Pages or another static host. The contact form opens the visitor's email client; this site does not send or store form submissions. Read `docs/content-and-claims.md`, `docs/security-review.md`, and `docs/deployment.md` for the implementation boundary and handoff.

## Deploy to Cloudflare Pages

1. Create a Cloudflare Pages project from this source.
2. Set the build command to `npm run build` and output directory to `out`.
3. Preview the project URL and verify the contact email and page metadata.
4. Add `helpex.dev` as a custom domain only after the site owner approves production publication.
5. Keep DNS changes separate from source deployment and check current records before changing them.

The interactive architecture map and permission matrix are illustrative concept views. Product lifecycle and workspace mockups have been removed. No model, MCP server, approval backend, analytics, or tracking script is connected.
