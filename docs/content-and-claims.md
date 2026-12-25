# Public content and claim boundaries

This site describes HelpeX as an independent personal agent platform in private alpha. It avoids presenting roadmap items as released product features.

## Evidence-backed copy used on the site

- The current project is divided into Core, App, Guard, Integrations, Vision, Infra, and documentation responsibilities.
- Current code includes provider adapters, MCP tool discovery/lifecycle, permission decisions, approval lifecycle code, and audit/redaction logic.
- Permission decisions can allow, ask for approval, or deny. The website itself does not connect to these services.
- The current product is in private alpha. Live deployment, a released public approval UI, and end-to-end behavior across all setups are not claimed.
- Local Ollama is one supported provider path. The site does not claim every deployment is local-first or that every request stays on the user's device.
- Audit and redaction code exists. The site does not claim tamper-proof logs, certification, or an independent security audit.

## Demonstration boundary

The architecture map and permission matrix are local concept interactions. They do not call a model, connect to MCP, send tool requests, persist messages, or execute actions. The site labels these where a user can interact with them. The earlier workspace, lifecycle, and static approval mockups were removed in the 2026-12-23 landing/subpage redesign.

## Design source

The connected Figma account did not expose a file search/list operation, and no current file key was available. The saved `HelpeX Theme Variations Board.png` identifies Graphite + Sage as the recommended theme. Its tokens and visual cues were used provisionally; this is not represented as a verified implementation of the latest Figma frame.

> **Status update 2026-12-06 (ARN-48):** verified against the live `app/globals.css`, the shipped tokens are now `--bg: #101010` and `--accent: #9eb8ff` (plus the surface/line/ink scale in `:root`) — the Graphite + Sage board values no longer match the CSS. `README.md`'s Design tokens section was corrected accordingly; the public-copy boundaries above are unchanged.
>
> **Status update 2026-12-22 (ARN-30):** the legacy Graphite/blue stylesheet was removed. The shipped site now uses the amber/Space Grotesk token system documented in `README.md`. Marketing copy was reconciled with the claim boundaries above: the hero no longer claims “100% private / zero cloud,” primary CTAs now point to “alpha builds” instead of implying a public installer, the footer says “Source-available under the HelpeX Community License,” and unbenchmarked RAM figures were removed.
>
> **Status update 2026-12-23 (ARN-30):** the landing page was revised after a design critique using the `unslop` and `emil-design-eng` skills. The fake chat/approval app mock and dramatic hero were removed; the hero now shows one static Guard decision example, followed by the interactive permission matrix. The JS-gated reveal that hid below-fold content is gone, the permission matrix has clearer selected states and mobile layout, primary CTAs read “Alpha build guide,” and the closing next step is “Contact HelpeX.” The stale blue `/og.svg` share card was replaced with `/og.png`; tokens in `README.md` reflect the toned semantic palette.
>
> **Status update 2026-12-23 (ARN-30, subpages):** all six subpages now use the shared editorial `PageIntro` + sticky `DocLayout`/`DocNav` system. The product workspace/lifecycle mockups and the static disabled approval mockup were removed; the concept-demo and reveal files were deleted. Release tabs, code block, architecture map, permission matrix, contact form, and tables use the shared tokens. Claims and status boundaries above are unchanged. `mcp__21st__check` on the new editorial system reports 0 errors and 0 warnings.
>
> **Status update 2026-12-24:** public copy now uses the slogan “All in one control for everything” as the hero headline and metadata title. Named third-party products and platforms in rendered copy were replaced with generic capability categories (surveillance systems, IP cameras, alarm panels, local models, tool connectors, ARM boards).
>
> **Status update 2026-12-24 (admin + privacy):** the `/admin` panel now includes a 30-day signups chart and a pipeline breakdown. The waitlist band and form state that email (and optional name) are stored only to contact the visitor about early access — not for marketing, analytics, or profiles — and that removal can be requested by email.
>
> **Status update 2026-12-24 (real analytics + cookie consent):** `/admin` analytics cards now read real anonymous aggregates from `site_events`. Client page-view and download-click tracking only sends after cookie consent is accepted (`hx_cookie_consent` cookie + local storage); `GET /vcard` records aggregate QR scans server-side and redirects to the existing vCard at `contacts.helpex.dev/arnost.vcf`. The cookie banner copy now discloses anonymous analytics instead of claiming no tracking.
>
> **Status update 2026-12-24 (team page):** added `/team/` with the founder profile (Arnošt Dobrucký, Founder & CEO, based in Slovakia) and a link to the existing vCard at `contacts.helpex.dev/arnost.vcf`. No other team members are listed; the page states profiles will be added as the team grows. Team link added to navbar, footer, sitemap, and `public/llms.txt`.
>
> **Status update 2026-12-24 (admin team persistence):** Team profiles are now real and persisted in SQLite (`team_members`, seeded once from `lib/team-data.ts`). The `/admin` dashboard now gates access behind the existing admin session sign-in (`ADMIN_PASSWORD` + `ADMIN_SESSION_SECRET`, `/api/admin/session`, login/logout, sidebar/mobile sign-out). Team CRUD goes through authenticated `/api/admin/team/` (GET/POST/PATCH/DELETE, same-origin checks, validation) and `/team/` is dynamic, reading the DB immediately. Profile photo uploads (image/*, 2 MB max, data URL) persist and render on `/team/`; quotes render in the member quote block.
>
> **Status update 2026-12-24 (rate limits + user dashboard mockup):** every API route now applies per-IP rate limiting (shared helper for session/logout/export/admin team/admin waitlist/restore plus existing limits for contact/waitlist/analytics/login, and `/vcard`). Added a noindex `/dashboard/` mockup preview of the signed-in user dashboard with a Clerk-shaped mock user, signed-in/signed-out states, invite code copy, build downloads, and account profile placeholder; no accounts or CLI auth are actually connected yet. Linked from the auth notice modal.
>
> **Status update 2026-12-25 (UI docs):** added `docs/design-system.md` covering the current tokens (dark/light), `hx-*` utility classes, component inventory, a per-route "what has what" surface map, admin monochrome primitives, user-dashboard mockup, and responsive/accessibility/motion rules. Corrected README's stale design-token values to match `app/globals.css`.
