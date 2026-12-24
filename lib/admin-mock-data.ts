export type WaitlistStatus = "new" | "invited" | "archived";

export interface WaitlistLead {
  id: string;
  email: string;
  name: string;
  source: string;
  status: WaitlistStatus;
  createdAt: string;
}

export const MOCK_WAITLIST_LEADS: WaitlistLead[] = [
  {
    id: "wl-101",
    email: "mara.novak@example.com",
    name: "Mara Novak",
    source: "codecon",
    status: "new",
    createdAt: "2026-12-24T09:14:00.000Z",
  },
  {
    id: "wl-102",
    email: "tomas.havel@example.com",
    name: "Tomáš Havel",
    source: "codecon",
    status: "invited",
    createdAt: "2026-12-23T16:42:00.000Z",
  },
  {
    id: "wl-103",
    email: "lena.ortiz@example.com",
    name: "Lena Ortiz",
    source: "contacts.helpex.dev",
    status: "new",
    createdAt: "2026-12-23T11:05:00.000Z",
  },
  {
    id: "wl-104",
    email: "jan.kral@example.com",
    name: "Jan Král",
    source: "landing",
    status: "invited",
    createdAt: "2026-12-22T19:28:00.000Z",
  },
  {
    id: "wl-105",
    email: "ines.carvalho@example.com",
    name: "Inês Carvalho",
    source: "codecon",
    status: "new",
    createdAt: "2026-12-22T13:51:00.000Z",
  },
  {
    id: "wl-106",
    email: "pavel.marek@example.com",
    name: "Pavel Marek",
    source: "product",
    status: "archived",
    createdAt: "2026-12-21T08:36:00.000Z",
  },
  {
    id: "wl-107",
    email: "sofia.brandt@example.com",
    name: "Sofia Brandt",
    source: "contacts.helpex.dev",
    status: "new",
    createdAt: "2026-12-20T17:09:00.000Z",
  },
  {
    id: "wl-108",
    email: "david.ruiz@example.com",
    name: "David Ruiz",
    source: "landing",
    status: "invited",
    createdAt: "2026-12-19T12:23:00.000Z",
  },
  {
    id: "wl-109",
    email: "hana.vesela@example.com",
    name: "Hana Veselá",
    source: "github",
    status: "new",
    createdAt: "2026-12-18T15:47:00.000Z",
  },
  {
    id: "wl-110",
    email: "lukas.benak@example.com",
    name: "Lukáš Beňák",
    source: "codecon",
    status: "archived",
    createdAt: "2026-12-17T10:12:00.000Z",
  },
  {
    id: "wl-111",
    email: "eva.kucerova@example.com",
    name: "Eva Kučerová",
    source: "pricing",
    status: "invited",
    createdAt: "2026-12-15T18:30:00.000Z",
  },
  {
    id: "wl-112",
    email: "marco.bellini@example.com",
    name: "Marco Bellini",
    source: "contacts.helpex.dev",
    status: "new",
    createdAt: "2026-12-14T09:02:00.000Z",
  },
];

export type ReleaseChannel = "stable" | "beta";

export interface ReleaseDownloads {
  windows?: string;
  macos?: string;
  linux?: string;
}

export interface ReleaseEntry {
  id: string;
  version: string;
  channel: ReleaseChannel;
  published: boolean;
  releasedAt: string;
  downloads: ReleaseDownloads;
  changelog: string;
}

export const MOCK_RELEASES: ReleaseEntry[] = [
  {
    id: "rel-042-beta",
    version: "0.4.2",
    channel: "beta",
    published: false,
    releasedAt: "2026-12-23",
    downloads: {
      windows: "https://downloads.helpex.dev/v0.4.2/helpex-windows-x64.exe",
      macos: "https://downloads.helpex.dev/v0.4.2/helpex-macos-arm64.dmg",
      linux: "https://downloads.helpex.dev/v0.4.2/helpex-linux-x64.tar.zst",
    },
    changelog: `# 0.4.2 beta

- Faster local event indexing for surveillance streams
- Guard approval prompts now show the requesting tool and scope
- Local model adapter health checks on startup
- Fix: waitlist form rejected some valid plus-alias addresses`,
  },
  {
    id: "rel-041",
    version: "0.4.1",
    channel: "stable",
    published: true,
    releasedAt: "2026-12-10",
    downloads: {
      windows: "https://downloads.helpex.dev/v0.4.1/helpex-windows-x64.exe",
      macos: "https://downloads.helpex.dev/v0.4.1/helpex-macos-arm64.dmg",
      linux: "https://downloads.helpex.dev/v0.4.1/helpex-linux-x64.tar.zst",
    },
    changelog: `# 0.4.1

- Permission tiers apply consistently across API and chat
- Dashboard loads audit history without blocking the UI
- Optional ARM board build validated
- Fix: loopback gateway rejected some refresh tokens`,
  },
  {
    id: "rel-040",
    version: "0.4.0",
    channel: "stable",
    published: true,
    releasedAt: "2026-11-28",
    downloads: {
      windows: "https://downloads.helpex.dev/v0.4.0/helpex-windows-x64.exe",
      linux: "https://downloads.helpex.dev/v0.4.0/helpex-linux-x64.tar.zst",
    },
    changelog: `# 0.4.0

- Introduced separate Guard boundary for consequential actions
- Local memory and automation storage moved under the app data path
- First source-only alpha build guide published`,
  },
];

export interface SiteBanner {
  active: boolean;
  message: string;
  ctaLabel: string;
  ctaHref: string;
}

export const MOCK_BANNER: SiteBanner = {
  active: false,
  message: "Meet HelpeX at CodeCon — live demos and early access signup at booth 14.",
  ctaLabel: "Say hello",
  ctaHref: "/contact/",
};

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const MOCK_FAQS: FaqItem[] = [
  {
    id: "faq-1",
    question: "Is HelpeX cloud-dependent?",
    answer:
      "No. Core, memory, and automations run on your own hardware. Cloud model providers stay off until you explicitly configure them.",
  },
  {
    id: "faq-2",
    question: "When does private alpha open?",
    answer:
      "We invite people from the waitlist in small batches as the Guard boundary and desktop builds are validated.",
  },
  {
    id: "faq-3",
    question: "Which cameras and alarms are supported?",
    answer:
      "Surveillance systems, IP cameras, and alarm panels are supported through local boundaries with explicit authority checks. Compatibility depends on your setup.",
  },
  {
    id: "faq-4",
    question: "What do you do with my waitlist email?",
    answer:
      "We store it only to contact you when early access opens. It is not used for marketing, analytics, or profiles, and you can ask us to remove it at any time.",
  },
];

export type InboxKind = "contact" | "bug";

export interface InboxItem {
  id: string;
  kind: InboxKind;
  name: string;
  email: string;
  subject: string;
  message: string;
  source: string;
  createdAt: string;
  resolved: boolean;
}

export const MOCK_INBOX: InboxItem[] = [
  {
    id: "in-201",
    kind: "bug",
    name: "Pavel Marek",
    email: "pavel.marek@example.com",
    subject: "ARM board build fails at local model adapter startup",
    message:
      "Built the alpha source on an ARM64 board. Core starts, but the local model adapter exits during health check with a missing library error.\n\nSteps: fresh checkout, npm/cargo build per guide, run the gateway, open the local model settings page.",
    source: "bug report form",
    createdAt: "2026-12-24T08:51:00.000Z",
    resolved: false,
  },
  {
    id: "in-202",
    kind: "contact",
    name: "Lena Ortiz",
    email: "lena.ortiz@example.com",
    subject: "CodeCon booth walkthrough for a small household setup",
    message:
      "We run a small surveillance setup at home and would like a walkthrough of how Guard handles alarms. Are you at booth 14 all week?",
    source: "contact form",
    createdAt: "2026-12-23T17:20:00.000Z",
    resolved: false,
  },
  {
    id: "in-203",
    kind: "contact",
    name: "Tomáš Havel",
    email: "tomas.havel@example.com",
    subject: "Private alpha use case: local cameras and alarm panel",
    message:
      "Interested in early access. Our setup has IP cameras and an alarm panel on a separate LAN. Happy to share feedback on the approval flow.",
    source: "contact form",
    createdAt: "2026-12-23T12:04:00.000Z",
    resolved: true,
  },
  {
    id: "in-204",
    kind: "bug",
    name: "David Ruiz",
    email: "david.ruiz@example.com",
    subject: "Download checksum link returns 404 for Linux build",
    message:
      "The release guide links a SHA-256 verification command, but the checksum file URL for the Linux archive returns 404. Reproduced on two browsers.",
    source: "bug report form",
    createdAt: "2026-12-22T10:33:00.000Z",
    resolved: false,
  },
  {
    id: "in-205",
    kind: "contact",
    name: "Eva Kučerová",
    email: "eva.kucerova@example.com",
    subject: "Question about provider setup and local models",
    message:
      "Can HelpeX use a local model on the same machine as the core, or should it run on a separate host? Also curious whether configuration is UI-based or file-based.",
    source: "contact form",
    createdAt: "2026-12-21T16:18:00.000Z",
    resolved: false,
  },
  {
    id: "in-206",
    kind: "bug",
    name: "Hana Veselá",
    email: "hana.vesela@example.com",
    subject: "Waitlist form rejected a valid plus-alias email",
    message:
      "Submitting an email with a + alias showed 'Please provide a valid email address'. Plain address worked. Browser: Firefox on macOS.",
    source: "bug report form",
    createdAt: "2026-12-20T09:47:00.000Z",
    resolved: true,
  },
];
