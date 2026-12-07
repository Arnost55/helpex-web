# HelpeX public website

Standalone Next.js + TypeScript static website for HelpeX. The project originally used the saved Graphite + Sage theme board as a provisional reference because the newer Figma frames were not discoverable through the connected Figma tools during that sprint; the shipped CSS has since diverged from those board values (see Design tokens).

## Design tokens

Tokens are centralized in `app/globals.css`. Verified against the live file on 2026-12-06, the `:root` values are: `--bg: #101010`, `--surface: #171717`, `--surface-2: #1e1e1e`, `--surface-3: #262626`, `--line: #383838`, `--line-strong: #454545`, `--ink: #ececec`, `--accent: #9eb8ff`, plus `--green: #7dd3a8`, `--amber: #f5c879`, and `--teal: #8acad1`. The earlier Graphite + Sage board values (`#0E1211` base, `#79A996` accent, etc.) no longer match `globals.css` and are superseded by the values above.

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

The interactive lifecycle, workspace, and architecture views are concept demonstrations. No model, MCP server, approval backend, analytics, or tracking script is connected.
