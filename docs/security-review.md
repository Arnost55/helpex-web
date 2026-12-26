# Security review

## Checks performed

- The static site contains no API keys, secrets, analytics, tracking tags, or third-party script hosts.
- Contact fields are required/validated by the browser and length-limited. The email body and subject are URL-encoded before a `mailto:` handoff.
- The site has no form submission endpoint and does not store contact data. The visitor's email client opens a draft; the visitor decides whether to send it.
- Concept demo messages exist only in component state for the current page session and are explicitly not sent to a provider.
- Cloudflare Pages `_headers` applies a restrictive same-origin policy, denies framing, disables camera/microphone/location, and sets content-type/referrer protections. As of the uncommitted `public/_headers` change verified 2026-12-06, `script-src` and `style-src` are `'self'` only — the earlier `'unsafe-inline'` allowances were removed in the working tree (not yet committed); no `unsafe-eval` or external scripts are allowed.
- All product demos are labeled as concepts and cannot invoke HelpeX tools.

## Limits

- Headers have not been verified on a deployed Cloudflare Pages response because no public deployment was authorized.
- No independent penetration test or external security certification was performed.

## Status update 2026-12-22 (ARN-30)

Browser review was completed locally against the production static export (`out/`) with Playwright at 1280×720 and 390×844 on all seven routes.

- Verified: zero console errors and zero failed network requests after adding `app/icon.svg` and disabling speculative `next/link` prefetch for the static export; all internal links resolve; `npm run build` and `npm run verify:export` pass with per-route CSP hashes. (Historical: `verify:export` and the static-export pipeline were removed on 2026-12-26.)
- Verified interactions: mobile nav open/close with Escape focus return, zone-specific approval cards and focus return, workspace send/approval/reset focus, release tab panels and copy feedback reset, contact form labels and copy-email feedback, architecture map keyboard navigation.
- Verified layout: no horizontal page overflow at either viewport; primary controls meet the 44px touch target; no unlabeled form fields; no dangling `aria-controls` references.
- Remaining limit: `_headers` still has not been exercised on a live Cloudflare Pages response; Python's local static server does not apply CSP headers.
