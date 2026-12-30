"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "@/components/site-link";
import { assetPath } from "@/lib/asset-path";
import {
  ArrowRight,
  ChevronDown,
  Download,
  KeyRound,
  LayoutDashboard,
  LogOut,
  UserRound,
} from "lucide-react";
import {
  MOCK_CLERK_USER,
  MOCK_USER_ACTIVITY,
  MOCK_USER_RELEASES,
  MOCK_WAITLIST_INFO,
} from "@/lib/user-dashboard-mock";
import {
  AccountSection,
  DownloadsSection,
  EarlyAccessSection,
  MockAvatar,
  OverviewSection,
  type DashboardSectionId,
} from "@/components/user-dashboard/mock-sections";

const SECTIONS: Array<{
  id: DashboardSectionId;
  label: string;
  short: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: "overview", label: "Overview", short: "Overview", icon: LayoutDashboard },
  { id: "access", label: "Early access", short: "Access", icon: KeyRound },
  { id: "downloads", label: "Downloads", short: "Downloads", icon: Download },
  { id: "account", label: "Account", short: "Account", icon: UserRound },
];

function UserMenu({
  user,
  menuOpen,
  onToggle,
  onSignOut,
}: {
  user: typeof MOCK_CLERK_USER;
  menuOpen: boolean;
  onToggle: () => void;
  onSignOut: () => void;
}) {
  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label="Account menu"
        onClick={onToggle}
        className="inline-flex h-9 items-center gap-2 rounded-full border border-hx-border bg-hx-surface pr-3 pl-1.5 text-left transition-colors duration-150 ease-out hover:border-hx-border-hover"
      >
        <MockAvatar user={user} size="sm" />
        <span className="hidden text-[12px] font-medium text-hx-ink sm:block">
          {user.firstName} {user.lastName}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-hx-muted transition-transform duration-150 ${
            menuOpen ? "rotate-180" : ""
          }`}
          strokeWidth={1.6}
          aria-hidden="true"
        />
      </button>

      {menuOpen && (
        <div
          role="menu"
          className="absolute right-0 top-11 z-40 w-64 rounded-xl border border-hx-border bg-hx-surface p-3 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.6)]"
        >
          <p className="text-[13px] font-medium text-hx-ink">{user.fullName}</p>
          <p className="mt-0.5 font-mono text-[11px] break-all text-hx-muted">
            {user.primaryEmail}
          </p>
          <p className="mt-2 rounded-md border border-hx-border bg-hx-surface-subtle px-2 py-1 font-mono text-[10px] text-hx-muted">
            Clerk mock session
          </p>
          <div className="mt-3 border-t border-hx-border pt-2">
            <button
              type="button"
              role="menuitem"
              onClick={onSignOut}
              className="flex h-8 w-full items-center gap-2 rounded-md px-2 text-[12px] font-medium text-hx-ink-secondary transition-colors duration-150 hover:bg-hx-surface-subtle hover:text-hx-ink"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
              Sign out (mock)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function UserDashboardMock() {
  const [active, setActive] = useState<DashboardSectionId>("overview");
  const [signedIn, setSignedIn] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const user = MOCK_CLERK_USER;

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    if (SECTIONS.some((section) => section.id === hash)) {
      setActive(hash as DashboardSectionId);
    }
  }, []);

  function selectSection(id: DashboardSectionId) {
    setActive(id);
    setMenuOpen(false);
    window.history.replaceState(null, "", `#${id}`);
  }

  if (!signedIn) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-hx-bg px-4 py-12 font-sans text-hx-ink">
        <div className="w-full max-w-sm">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-xl font-medium tracking-[-0.03em] text-hx-ink">
              HELPE<span className="text-hx-amber">X</span>
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-hx-muted">
              Account
            </span>
          </div>

          <h1 className="mt-6 font-display text-2xl font-medium tracking-[-0.03em] text-hx-ink">
            Sign in to your dashboard
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-hx-ink-secondary">
            This is the mock Clerk signed-out state. In production this card is
            replaced by Clerk&apos;s sign-in flow.
          </p>

          <div className="hx-panel mt-6 rounded-2xl p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-hx-muted">
              Auth provider
            </p>
            <p className="mt-2 text-sm font-medium text-hx-ink">
              Clerk · mock session
            </p>
            <button
              type="button"
              onClick={() => setSignedIn(true)}
              className="hx-btn-primary mt-5 w-full !min-h-11 !text-sm"
            >
              Continue with Clerk (mock)
              <ArrowRight className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            </button>
            <Link
              href="/"
              className="mt-3 inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-hx-muted underline underline-offset-4 hover:text-hx-ink"
            >
              <ArrowRight className="h-3 w-3 rotate-180" strokeWidth={1.6} aria-hidden="true" />
              Back to helpex.dev
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeLabel =
    SECTIONS.find((section) => section.id === active)?.label ?? "Overview";

  return (
    <div className="min-h-screen bg-hx-bg font-sans text-hx-ink">
      <div className="mx-auto flex min-h-screen max-w-[1400px]">
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-hx-border px-5 py-6 md:flex">
          <Link
            href="/"
            aria-label="HelpeX home"
            className="inline-flex h-8 items-center rounded-lg transition-opacity duration-150 hover:opacity-85"
          >
            <Image
              src={assetPath("/brand/helpex-logo.svg")}
              alt="HelpeX"
              width={1616}
              height={340}
              unoptimized
              className="hx-logo-adapt h-6 w-auto"
            />
          </Link>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.1em] text-hx-muted">
            User dashboard · mockup
          </p>

          <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.1em] text-hx-muted/70">
            Sections
          </p>
          <nav aria-label="Dashboard sections" className="mt-2 flex flex-col gap-0.5">
            {SECTIONS.map((section) => {
              const isActive = active === section.id;
              const Icon = section.icon;
              return (
                <button
                  key={section.id}
                  type="button"
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => selectSection(section.id)}
                  className={`flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-[13px] transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hx-amber ${
                    isActive
                      ? "bg-hx-ink font-medium text-hx-bg"
                      : "text-hx-ink-secondary hover:bg-hx-surface-subtle hover:text-hx-ink"
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isActive ? "text-hx-bg" : "text-hx-muted"
                    }`}
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <span className="truncate">{section.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-auto border-t border-hx-border pt-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-hx-muted underline-offset-4 transition-colors duration-150 hover:text-hx-ink hover:underline"
            >
              <ArrowRight className="h-3 w-3 rotate-180" strokeWidth={1.6} aria-hidden="true" />
              Back to helpex.dev
            </Link>
            <p className="mt-2 font-mono text-[10px] leading-relaxed text-hx-muted/70">
              Mock Clerk user · preview only
            </p>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-hx-border bg-hx-bg/90 backdrop-blur">
            <div className="flex h-14 items-center justify-between gap-3 px-5 sm:px-8">
              <div className="flex min-w-0 items-center gap-3">
                <Link
                  href="/"
                  aria-label="HelpeX home"
                  className="inline-flex items-center md:hidden"
                >
                  <Image
                    src={assetPath("/brand/helpex-logo.svg")}
                    alt="HelpeX"
                    width={1616}
                    height={340}
                    unoptimized
                    className="hx-logo-adapt h-5 w-auto"
                  />
                </Link>
                <p className="hidden truncate font-mono text-[10px] uppercase tracking-[0.1em] text-hx-muted md:block">
                  Account
                  <span className="mx-1.5 text-hx-border-strong">/</span>
                  <span className="text-hx-ink">{activeLabel}</span>
                </p>
                <span className="rounded-full border border-hx-border bg-hx-surface-subtle px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-hx-muted">
                  Mockup
                </span>
              </div>
              <UserMenu
                user={user}
                menuOpen={menuOpen}
                onToggle={() => setMenuOpen((previous) => !previous)}
                onSignOut={() => {
                  setMenuOpen(false);
                  setSignedIn(false);
                }}
              />
            </div>

            <nav
              aria-label="Dashboard sections (mobile)"
              className="flex gap-1.5 overflow-x-auto px-4 pb-2.5 md:hidden"
            >
              {SECTIONS.map((section) => {
                const isActive = active === section.id;
                const Icon = section.icon;
                return (
                  <button
                    key={section.id}
                    type="button"
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => selectSection(section.id)}
                    className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium transition-colors duration-150 ease-out ${
                      isActive
                        ? "bg-hx-ink text-hx-bg"
                        : "border border-hx-border text-hx-ink-secondary hover:border-hx-border-hover hover:text-hx-ink"
                    }`}
                  >
                    <Icon
                      className={`h-3 w-3 ${isActive ? "text-hx-bg" : "text-hx-muted"}`}
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    {section.short}
                  </button>
                );
              })}
            </nav>
          </header>

          <main
            id="main"
            tabIndex={-1}
            className="min-w-0 flex-1 scroll-mt-4 px-5 py-7 focus:outline-none sm:px-8 sm:py-8 lg:px-10"
          >
            <div className="mx-auto max-w-5xl">
              <section hidden={active !== "overview"} aria-label="Dashboard overview">
                <OverviewSection
                  user={user}
                  waitlist={MOCK_WAITLIST_INFO}
                  releases={MOCK_USER_RELEASES}
                  activity={MOCK_USER_ACTIVITY}
                  onNavigate={selectSection}
                />
              </section>
              <section hidden={active !== "access"} aria-label="Early access">
                <EarlyAccessSection waitlist={MOCK_WAITLIST_INFO} />
              </section>
              <section hidden={active !== "downloads"} aria-label="Downloads">
                <DownloadsSection releases={MOCK_USER_RELEASES} />
              </section>
              <section hidden={active !== "account"} aria-label="Account">
                <AccountSection
                  user={user}
                  onSignOut={() => {
                    setMenuOpen(false);
                    setSignedIn(false);
                  }}
                />
              </section>

              <p className="mt-8 border-t border-hx-border pt-4 font-mono text-[10px] uppercase tracking-[0.06em] text-hx-muted/70">
                Mockup only · Clerk auth not connected · mock user and release data
              </p>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
