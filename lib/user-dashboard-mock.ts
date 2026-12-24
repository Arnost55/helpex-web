export interface MockClerkUser {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  primaryEmail: string;
  imageUrl: string;
  createdAt: string;
  plan: string;
}

export const MOCK_CLERK_USER: MockClerkUser = {
  id: "user_2mHxMockClerkPreview",
  firstName: "Mara",
  lastName: "Novak",
  fullName: "Mara Novak",
  primaryEmail: "mara.novak@example.com",
  imageUrl: "",
  createdAt: "2026-12-22",
  plan: "Private alpha",
};

export interface MockWaitlistStep {
  label: string;
  date: string;
  state: "done" | "current" | "upcoming";
  detail: string;
}

export interface MockWaitlistInfo {
  status: string;
  source: string;
  inviteCode: string;
  joinedAt: string;
  invitedAt: string;
  steps: MockWaitlistStep[];
}

export const MOCK_WAITLIST_INFO: MockWaitlistInfo = {
  status: "Invited",
  source: "codecon",
  inviteCode: "HX-CC-7F3K",
  joinedAt: "22 Dec 2026",
  invitedAt: "24 Dec 2026",
  steps: [
    {
      label: "Signed up",
      date: "22 Dec 2026",
      state: "done",
      detail: "Joined the waitlist from the CodeCon landing page.",
    },
    {
      label: "Invited",
      date: "24 Dec 2026",
      state: "done",
      detail: "Your private-alpha invite has been issued.",
    },
    {
      label: "Redeem invite",
      date: "Next step",
      state: "current",
      detail: "Use your invite code to open build access.",
    },
    {
      label: "First session",
      date: "Planned",
      state: "upcoming",
      detail: "Connect a local host and run your first Guard-checked request.",
    },
  ],
};

export interface MockUserRelease {
  id: string;
  version: string;
  channel: "stable" | "beta";
  releasedAt: string;
  highlights: string[];
  downloads: Array<{ os: string; href: string }>;
}

export const MOCK_USER_RELEASES: MockUserRelease[] = [
  {
    id: "rel-041",
    version: "0.4.1",
    channel: "stable",
    releasedAt: "10 Dec 2026",
    highlights: [
      "Permission tiers apply consistently across API and chat.",
      "Dashboard loads audit history without blocking the UI.",
      "Optional ARM board build validated.",
    ],
    downloads: [
      { os: "Windows", href: "https://downloads.helpex.dev/v0.4.1/helpex-windows-x64.exe" },
      { os: "macOS", href: "https://downloads.helpex.dev/v0.4.1/helpex-macos-arm64.dmg" },
      { os: "Linux", href: "https://downloads.helpex.dev/v0.4.1/helpex-linux-x64.tar.zst" },
    ],
  },
  {
    id: "rel-042-beta",
    version: "0.4.2",
    channel: "beta",
    releasedAt: "23 Dec 2026",
    highlights: [
      "Faster local event indexing for surveillance streams.",
      "Guard approval prompts show the requesting tool and scope.",
      "Local model adapter health checks on startup.",
    ],
    downloads: [
      { os: "Windows", href: "https://downloads.helpex.dev/v0.4.2/helpex-windows-x64.exe" },
      { os: "macOS", href: "https://downloads.helpex.dev/v0.4.2/helpex-macos-arm64.dmg" },
      { os: "Linux", href: "https://downloads.helpex.dev/v0.4.2/helpex-linux-x64.tar.zst" },
    ],
  },
];

export interface MockActivityItem {
  id: string;
  label: string;
  detail: string;
  date: string;
}

export const MOCK_USER_ACTIVITY: MockActivityItem[] = [
  {
    id: "act-1",
    label: "Invite issued",
    detail: "Private-alpha invite for v0.4.1",
    date: "24 Dec 2026",
  },
  {
    id: "act-2",
    label: "Waitlist confirmed",
    detail: "Source: codecon",
    date: "22 Dec 2026",
  },
  {
    id: "act-3",
    label: "Account created",
    detail: "Mock Clerk user profile",
    date: "22 Dec 2026",
  },
];
