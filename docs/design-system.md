# UI design system & surface map

Last verified against the live code on **2026-12-25**. Tokens: `app/globals.css`. Shared primitives: `components/`. Routes: `app/`.

This document answers **what has what**: tokens, motion, shared classes, components, route surfaces, data wiring, and the two visual systems (public editorial vs. monochrome admin vs. user-dashboard mockup).

---

## 1. Principles

- **Editorial, matte, high-contrast.** Hairline borders, space, strong type hierarchy; no decorative gradients or neon glows except the subtle amber hero halo.
- **Two deliberate palettes.** Public pages + user dashboard use the warm `hx-*` palette with amber as the semantic accent (Guard, status emphasis). `/admin` is strictly matte black/white monochrome and does not use amber tokens.
- **Small dependency surface.** Tailwind v4 + `lucide-react`; charts are hand-built CSS bars (`SparkBars`, admin pipeline bars); no chart library.
- **Motion is restrained.** Transform/opacity transitions, View Transitions ripple for theme switch, full `prefers-reduced-motion` fallback.
- **Fail-closed defaults.** Banner starts off, new releases start beta + draft, admin requires session, admin/dashboard are `noindex`, empty states are explicit.

---

## 2. Design tokens (`app/globals.css`)

### 2.1 Color tokens

Defaults live in `@theme`; light overrides live in `[data-theme="light"]`.

| Token | Dark (default) | Light override | Role |
|---|---|---|---|
| `--color-hx-bg` | `#0e0e0f` | `#f7f6f2` | Page background |
| `--color-hx-paper` | `#141416` | `#ffffff` | Alternate light band / cards |
| `--color-hx-surface` | `#17171a` | `#ffffff` | Panels, fields, surfaces |
| `--color-hx-surface-subtle` | `#1c1c20` | `#efede6` | Inset / subtle wells |
| `--color-hx-surface-hover` | `#222227` | `#f2f1ec` | Hover fills |
| `--color-hx-surface-elevated` | `#202025` | `#ffffff` | Elevated surface |
| `--color-hx-surface-deep` | `#141416` | `#141413` | Deep surface |
| `--color-hx-void` | `#09090b` | `#111110` | Dramatic dark band (permission gate) |
| `--color-hx-ink` | `#f4f3ef` | `#141413` | Primary text |
| `--color-hx-ink-secondary` | `#b4b3ac` | `#52514b` | Supporting text |
| `--color-hx-muted` | `#8f8e88` | `#66655e` | Meta / labels |
| `--color-hx-border` | `rgb(255 255 255 / 0.08)` | `rgb(20 20 19 / 0.08)` | Hairline borders |
| `--color-hx-border-hover` | `rgb(255 255 255 / 0.16)` | `rgb(20 20 19 / 0.16)` | Hover border |
| `--color-hx-border-strong` | `rgb(255 255 255 / 0.28)` | `rgb(20 20 19 / 0.28)` | Strong border |
| `--color-hx-amber` | `#e59a34` | `#c26a0c` | Accent (Guard, highlights) |
| `--color-hx-amber-soft` | `rgb(229 154 52 / 0.13)` | `#fdf3e4` | Accent soft fill |
| `--color-hx-amber-dark` | `#e59a34` | `#e59a34` | Fixed accent for dark surfaces |
| `--color-hx-green` | `#4cc38a` | `#15803d` | Success / allowed |
| `--color-hx-green-soft` | `rgb(76 195 138 / 0.13)` | `#edf7f1` | Success soft fill |
| `--color-hx-green-dark` | `#4cc38a` | `#4cc38a` | Fixed success for dark surfaces |
| `--color-hx-rust` | `#ef645c` | `#b91c1c` | Blocked / error |
| `--color-hx-rust-soft` | `rgb(239 100 92 / 0.13)` | `#fdf0ef` | Error soft fill |
| `--color-hx-rust-bright` | `#ef645c` | `#ef645c` | Fixed error for dark surfaces |

### 2.2 Typography

| Token | Value | Usage |
|---|---|---|
| `--font-display` | Space Grotesk → system sans | Headlines, numerals, member/team cards |
| `--font-sans` | Geist → system sans | Body copy |
| `--font-mono` | Geist Mono → monospace | Meta, eyebrows, dates, code, audit lines |

Body base: `15px`, line-height `1.6`, `-webkit-font-smoothing: antialiased`. `p { text-wrap: pretty }`, `h1/h2 { text-wrap: balance }`.

### 2.3 Motion tokens

| Token | Value |
|---|---|
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` |
| `--ease-silk` | `cubic-bezier(0.4, 0, 0.2, 1)` |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` |
| transition default | `var(--ease-out)` |

---

## 3. Theme system & ripple

- Default: `<html data-theme="dark">`; light overrides tokens via `[data-theme="light"]`.
- `ThemeToggle` (`components/theme-toggle.tsx`) stores choice in `localStorage` key `hx-theme` and writes `document.documentElement.dataset.theme`.
- **Theme-switch ripple** uses the View Transitions API:
  - dark → light: circular clip-path expands from **top-left** `(0, 0)` to bottom-right.
  - light → dark: expands from **bottom-right** to top-left.
  - duration `700ms`, easing `cubic-bezier(0.22, 1, 0.36, 1)`, animating `::view-transition-new(root)`.
  - guard against overlapping clicks; `prefers-reduced-motion` and unsupported browsers fall back to an instant swap.
  - `html.hx-theme-swap` freezes regular CSS transitions during snapshot capture.
- CSS: default view-transition crossfade disabled (`animation: none`), `old(root) z-index: 1`, `new(root) z-index: 2`.

---

## 4. Scaffold, navigation, and layout

### `SiteChrome` (`components/site-shell.tsx`)

- **Public routes:** Navbar → `<main id="main" tabIndex={-1}>` → Footer → CookieBanner → AnalyticsTracker.
- **`/admin` and `/dashboard`:** marketing chrome is bypassed; pages render their own standalone shells. Root layout skip link (`#main`) still applies (`admin-dashboard.tsx` has `id="main"`).
- Root layout (`app/layout.tsx`): Space Grotesk / Geist / Geist Mono fonts, global metadata with slogan "All in one control for everything", theme-color `#0e0e0f`, skip link.

### Landing page (`components/landing/landing-page.tsx`) — 7 bands

| Band | Content |
|---|---|
| 1 · Hero | Amber halo + soft white core glow; slogan h1; explanatory copy; CTAs "Alpha build guide" + "See Guard decide"; meta |
| 2 · Integrations | 5 generic categories (Surveillance systems, Alarm panels, Smart home devices, Local AI models, Tool connectors) |
| 3 · Permission gate | Dark `bg-hx-void` band with interactive `PermissionMatrix` |
| 4 · Architecture | Boundary flow steps (You → Core → Guard → Integrations → Hardware) + architecture link |
| 5 · Local-first | `PrivacySplit` two-column local/optional lists |
| 6 · Waitlist | `WaitlistForm` + "Waitlist only" data-use block + removal email |
| 7 · Closing | Dark rounded card: source build guide + contact |

### Subpage system

Every subpage uses `PageIntro` (`index`, `eyebrow`, `title`, `description`, optional `AsideCard`) + `DocLayout` (sticky `DocNav` + `DocSection`s). Index labels: Product `01`, Architecture `02`, Security `03`, Developers `04`, About `05`, Team `06`, Contact `07`; Pricing uses `Pricing`.

---

## 5. Shared CSS utility/component classes

Defined in `@layer components` / global CSS and used across public pages and the user dashboard.

| Class | What it does | Used by |
|---|---|---|
| `.hx-enter` | 680ms rise-in (translateY 16 → 0, opacity) | Hero, PageIntro, modal, permission matrix, architecture map, release tabs |
| `.hx-enter-soft` | 360ms fade-shift (translateY 8 → 0) | Permission matrix panels, tab panels, modal, cookie banner |
| `.hx-delay-1..5` | 70–360ms animation delays | Hero staggered content |
| `.hx-reveal` + `[data-visible="true"]` + `[data-delay="1..5"]` | Scroll reveal (720ms opacity/translate) toggled by `ScrollReveal` | Landing, pricing, privacy list |
| `.hx-logo-adapt` | Inverts logo to black in light theme (`brightness(0)`) | Navbar, Footer, user dashboard |
| `.hx-hover-lift` | Hover lift (-2px) + shadow + border hover; light overrides | Panels/cards on most subpages & user dashboard |
| `.hx-panel` | Surface + hairline border + inset highlight/shadow; light override | Marketing panels, forms, modals, dashboard cards |
| `.hx-window` | Heavier elevated window shadow; light override | Defined in CSS, currently unused |
| `.hx-panel-well` | Fixed dark inset well (`#0c0c0e`) for code/verification blocks | `code-block`, `release-tabs` |
| `.hx-drafting-grid` | 64px drafting grid overlay (3% line alpha) | `PageIntro` background mask |
| `.hx-btn-primary` | Pill, ink bg / bg text, min-h 2.75rem | Primary CTAs everywhere |
| `.hx-btn-secondary` | Pill, surface bg + border | Secondary CTAs, copy buttons, modal |
| `.hx-btn-light` | Light pill on dark cards (`#f7f6f2`) | Closing cards on about/product/architecture/security/developers/pricing/team |
| `.hx-btn-ghost-dark` | Transparent pill on dark cards | Same closing cards |
| `.skip-link` | Fixed skip link, slides in on focus | Root layout |
| `::view-transition-*` + `html.hx-theme-swap` | Theme ripple pseudo-layer rules + transition freeze | ThemeToggle |

---

## 6. Component inventory

| Component | File | What it provides |
|---|---|---|
| `SiteChrome`, `PageIntro`, `AsideCard` | `components/site-shell.tsx` | Global public scaffold, subpage hero, sidebar summary card |
| `Navbar` | `components/landing/navbar.tsx` | Sticky nav (Team added), mobile menu, Login/Register → AuthNoticeModal, ThemeToggle |
| `Footer` | `components/landing/footer.tsx` | Brand block, Platform / Build / Project link columns, source repo link |
| `LandingPage` | `components/landing/landing-page.tsx` | The 7 bands described above |
| `PermissionMatrix` | `components/landing/permission-matrix.tsx` | Interactive READ/WRITE/EXECUTE/SENSITIVE tabs + audit trace |
| `PrivacySplit` | `components/landing/privacy-split.tsx` | Local-first vs. opt-in lists |
| `ScrollReveal` | `components/scroll-reveal.tsx` | IntersectionObserver scroll reveal wrapper |
| `SiteLink` | `components/site-link.tsx` | `next/link` wrapper with `prefetch={false}` default |
| `ContactForm` | `components/contact-form.tsx` | Name/email/interest/note + honeypot, `/api/contact` submit, copy email |
| `WaitlistForm` | `components/waitlist-form.tsx` | Email + optional name + honeypot, `/api/waitlist` submit, "Waitlist only" privacy note |
| `CookieBanner` | `components/cookie-banner.tsx` | Consent copy, Accept analytics / Decline, writes `hx_cookie_consent` cookie + local storage, dispatches `hx-consent-changed` |
| `AuthNoticeModal` | `components/auth-notice-modal.tsx` | Login/register disabled dialog; links Contact and **Preview dashboard** |
| `ThemeToggle` | `components/theme-toggle.tsx` | Dark/light toggle + View Transitions ripple |
| `AnalyticsTracker` | `components/analytics-tracker.tsx` | Consent-gated page_view + download_click sender; never runs on `/admin` |
| `DocLayout`, `DocSection` | `components/subpages/editorial.tsx` | Sticky sidebar doc layout + section wrapper |
| `DocNav` | `components/subpages/doc-nav.tsx` | In-page anchor nav (desktop aside + mobile horizontal) |
| `ArchitectureMap` | `components/subpages/architecture-map.tsx` | 5-tab conceptual system map |
| `CodeBlock` | `components/subpages/code-block.tsx` | Dark well code block + copy button |
| `ReleaseTabs` | `components/subpages/release-tabs.tsx` | Desktop / ARM board / Linux release tabs, specs, verification command copy, source link |
| `AdminDashboard` | `components/admin-dashboard/admin-dashboard.tsx` | Monochrome admin shell, auth gate (session check/login/logout), sidebar/mobile nav, hash section sync |
| `admin ui.tsx` | `components/admin-dashboard/ui.tsx` | `Panel`, `Badge`, `SectionHeader`, `EmptyState`, `Field`, `SparkBars`, `INPUT_CLASS`, `TEXTAREA_CLASS`, `BTN_PRIMARY/SECONDARY/GHOST`, `TABLE_HEAD_CLASS`, `formatShortDate` (UTC deterministic), `formatNumber` |
| `WaitlistSection` | `components/admin-dashboard/waitlist-section.tsx` | Filters, `new/invited/archived` toggles, CSV export (local mock state) |
| `ReleasesSection` | `components/admin-dashboard/releases-section.tsx` | Release CRUD, markdown preview, draft/live toggle (local mock state) |
| `SiteControlsSection` | `components/admin-dashboard/site-controls-section.tsx` | Banner switch + preview, FAQ CRUD (local mock state) |
| `TeamSection` | `components/admin-dashboard/team-section.tsx` | Real team CRUD via `/api/admin/team/`, photo upload (2 MB, data URL), quote, vCard, delete confirm |
| `AnalyticsSection` | `components/admin-dashboard/analytics-section.tsx` | Real metric cards + minimal monochrome bars (page views, download clicks by OS, 14-day conversion, QR scans) |
| `InboxSection` | `components/admin-dashboard/inbox-section.tsx` | Open/resolved/all tabs, type filter, expandable body, mark resolved (local mock state) |
| `UserDashboardMock` | `components/user-dashboard/user-dashboard-mock.tsx` | Standalone user-dashboard shell: sidebar/mobile nav, user menu, mock signed-in/out gate, section switching |
| `mock-sections.tsx` | `components/user-dashboard/mock-sections.tsx` | `OverviewSection`, `EarlyAccessSection`, `DownloadsSection`, `AccountSection`, `MockAvatar` |
| `Mock data` | `lib/admin-mock-data.ts`, `lib/user-dashboard-mock.ts`, `lib/team-data.ts` | Leads, releases, banner, FAQs, inbox, dashboard mock user/waitlist/releases/activity, team seed model |

---

## 7. Surface map — what has what

| Route | Surface | Shell | Visual system | Key sections / components | Data / auth |
|---|---|---|---|---|---|
| `/` | Landing | SiteChrome + Navbar/Footer | `hx-*` warm dark + amber hero halo | 7 bands (hero → integrations → permission gate → architecture → privacy split → waitlist → closing) | Waitlist posts `/api/waitlist`; analytics consent-gated |
| `/product/` | Product | SiteChrome + PageIntro + DocLayout | `hx-*` | Capabilities cards, action flow, `ReleaseTabs`, next-step dark card | Illustrative; source build only |
| `/architecture/` | Architecture | Same | `hx-*` | `ArchitectureMap`, 5-step flow, 3 hardware cards, role table, status links | Concept model |
| `/security/` | Security | Same | `hx-*`, dark `PermissionMatrix` well | Permission tiers, approval lifecycle, trust boundaries, status card | Concept model |
| `/developers/` | Developers | Same | `hx-*` | Overview, permission flow `CodeBlock`, 3 extension cards, tier table, alpha status | Conceptual SDK |
| `/pricing/` | Pricing | SiteChrome + PageIntro | `hx-*` | 3 tier cards (Household amber top border), FAQ list, closing CTA | Pricing direction only |
| `/about/` | About | PageIntro + DocLayout | `hx-*` | Why, 4 principles cards, status card | — |
| `/team/` | Team | PageIntro + DocLayout | `hx-*` | DB-backed member cards (photo/initials, quote block, focus, location/email, vCard + contact buttons), "How we work" cards, contact card | Dynamic (`force-dynamic`), reads `team_members`; admin-edited |
| `/contact/` | Contact | SiteChrome + PageIntro | `hx-*` | Direct-line aside + `ContactForm`; copy email | `/api/contact` via Resend if configured |
| `/admin/` | Site admin | Standalone, no marketing chrome | **Strict monochrome** (`#0a0a0a`, `#101010`, white, `border-white/10`, white/40–70 text; no amber) | Sidebar/mobile tabs: Waitlist, Releases, Site controls, Team, Analytics, Inbox; sign-out; login screen | Auth: `/api/admin/session`, `/api/admin/login` (`ADMIN_PASSWORD` + `ADMIN_SESSION_SECRET`). Team + Analytics real; other four local mock state |
| `/dashboard/` | User dashboard mockup | Standalone, no marketing chrome; noindex | `hx-*` warm palette + amber accent | Sidebar/mobile nav: Overview, Early access, Downloads, Account; mock Clerk user menu; signed-in/out gate | Mock only (`lib/user-dashboard-mock.ts`); Clerk not installed |
| `/vcard/` | Tracked vCard redirect | Route handler | n/a | 302 to `contacts.helpex.dev/arnost.vcf` + `qr_scan` event | Rate-limited (60/5m) |

### Admin section data status

| Section | Data mode | API / store |
|---|---|---|
| Waitlist & leads | Local mock state | `lib/admin-mock-data.ts`; real waitlist APIs exist under `/api/admin/waitlist` |
| Releases & changelog | Local mock state | `lib/admin-mock-data.ts` |
| Site controls | Local mock state | `lib/admin-mock-data.ts` |
| Team profiles | Persisted | `/api/admin/team/` (GET/POST/PATCH/DELETE) → `team_members` SQLite; photo upload → data URL |
| Analytics | Real server-side | `getSiteAnalytics()` server-side, gated by admin cookie; `site_events` SQLite |
| Contact & bug inbox | Local mock state | `lib/admin-mock-data.ts` |

Admin footer note reflects this: “Team + analytics persist · other editors local state”.

### Admin monochrome UI primitives

- Root: `bg-[#0a0a0a]`, text white, selection white/black.
- Panels: `#101010` + `border-white/10`; active nav/tab = white bg + black text; inactive = white/55–60.
- Inputs: black bg, `border-white/15`, focus border white/50.
- Buttons: primary = white bg/black text; secondary = transparent + white/15 border; ghost = h-7 text button.
- Badges: solid (white), outline (white/25), dim (white/10).
- Charts: CSS bars only (`SparkBars`, pipeline bars); deterministic UTC date formatting and comma grouping.

### User dashboard mockup specifics

- Mock Clerk shape (`lib/user-dashboard-mock.ts`): `id`, `firstName`, `lastName`, `fullName`, `primaryEmail`, `imageUrl`, `createdAt`, `plan`.
- Default state: mock signed-in; Account sign-out (mock) / user menu Sign out → signed-out gate with "Continue with Clerk (mock)" + "Back to helpex.dev".
- Sections: Overview (status cards, invite summary, latest build, activity), Early access (invite code copy, waitlist steps), Downloads (stable/beta builds, OS links with `data-hx-download`), Account (profile, Clerk user ID, placeholder manage account, integration note).
- No Clerk dependency; swap boundary with Clerk's `SignedIn` / `SignIn` / `useUser` / `UserButton` later.

---

## 8. Content & state rules

- **Slogan:** "All in one control for everything." — hero, metadata titles, OG/Twitter, manifest, footer.
- **Generic capability copy:** use categories (surveillance systems, IP cameras, alarm panels, local models, tool connectors, ARM boards); no third-party brand names in rendered copy.
- **Waitlist privacy:** email/name only for early-access contact; "Waitlist only" block + removal email; cookie banner discloses anonymous analytics; client tracking only after consent (`hx-cookie-consent-v2` local storage + `hx_cookie_consent` cookie, 180 days).
- **Admin auth:** server-side session cookie (`hx_admin`, HMAC, password-fingerprint claim); `/admin` analytics data only fetched when authenticated; login refresh loads real analytics.
- **Noindex:** `/admin` and `/dashboard` metadata robots `{ index: false, follow: false }`.
- **Deterministic formatting:** admin date/number helpers avoid locale `Intl` mismatch; never use `Intl.DateTimeFormat(undefined, …)` in SSR-rendered client components.

---

## 9. Responsive, accessibility, and motion rules

- Breakpoints used: `sm` 640px (grids, forms), `md` 768px (admin sidebar visible / public nav still mobile), `lg` 1024px (public navbar desktop, multi-column layouts), `xl` 1280px (admin 4-col analytics).
- Touch targets: primary controls ≥ 44px (`min-h-11`/`min-h-12`); admin buttons are compact (h-7–h-9) desktop-first but remain usable.
- Focus: global `:focus-visible` 2px ink outline; admin uses white outlines; inputs and select controls have explicit focus rings.
- Live regions: admin sections use `role="status"` sr-only live messages; errors use `role="alert"`; copy buttons announce result.
- Dialogs/tabs: `AuthNoticeModal` has `aria-modal`, labelled ids, focus on open, Escape closes, focus return; permission matrix uses `aria-pressed`; tabs use roles + arrow key navigation.
- Reduced motion: `@media (prefers-reduced-motion: reduce)` zeroes animation/transition durations and neutralizes `.hx-reveal`, `.hx-enter`, `.hx-enter-soft`; theme ripple skipped in JS.
- CSP/header notes live in `public/_headers`, `docs/security-review.md`, and `docs/deployment.md`.

---

## 10. File map

```
app/
  globals.css                  tokens + hx-* classes + theme/view-transition CSS
  layout.tsx                   fonts, global metadata, skip link, SiteChrome
  page.tsx                     landing
  product|architecture|security|developers|pricing|about|contact|team/page.tsx
  admin/page.tsx               server-gated analytics + AdminDashboard
  dashboard/page.tsx           user dashboard mockup
  vcard/route.ts               tracked vCard redirect
components/
  site-shell.tsx               SiteChrome / PageIntro / AsideCard
  landing/                     landing-page, navbar, footer, permission-matrix, privacy-split
  subpages/                    editorial (DocLayout/DocSection), doc-nav, architecture-map, code-block, release-tabs
  admin-dashboard/             admin-dashboard + ui + six section components
  user-dashboard/              user-dashboard-mock + mock-sections
  contact-form, waitlist-form, cookie-banner, auth-notice-modal, theme-toggle,
  analytics-tracker, scroll-reveal, site-link
lib/
  admin-mock-data.ts           mock admin data (leads, releases, banner, FAQs, inbox)
  user-dashboard-mock.ts       mock Clerk user + dashboard data
  team-data.ts                 TeamMember model + seed + getInitials
  team-store.ts                SQLite team CRUD
  waitlist-store.ts            SQLite waitlist/audit/site_events/team tables
  analytics-store.ts           real analytics aggregates
  asset-path.ts, consent.ts, rate-limit.ts, api-rate-limit.ts, client-ip.ts, admin-auth.ts
docs/
  design-system.md             this file
  content-and-claims.md        public copy boundaries + status log
  security-review.md           security checks + limits
  deployment.md                hosting/env/static-export limits
```
