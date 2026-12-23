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
