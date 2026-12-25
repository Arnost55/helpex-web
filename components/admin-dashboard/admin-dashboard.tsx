"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Inbox,
  Loader2,
  Lock,
  LogOut,
  Megaphone,
  Rocket,
  UserPlus,
  Users,
} from "lucide-react";
import { WaitlistSection } from "@/components/admin-dashboard/waitlist-section";
import { ReleasesSection } from "@/components/admin-dashboard/releases-section";
import { SiteControlsSection } from "@/components/admin-dashboard/site-controls-section";
import { TeamSection } from "@/components/admin-dashboard/team-section";
import { AnalyticsSection } from "@/components/admin-dashboard/analytics-section";
import { InboxSection } from "@/components/admin-dashboard/inbox-section";
import {
  BTN_PRIMARY,
  Field,
  INPUT_CLASS,
} from "@/components/admin-dashboard/ui";
import { assetPath } from "@/lib/asset-path";
import type { AnalyticsData } from "@/lib/analytics-store";

type SectionId = "waitlist" | "releases" | "site" | "team" | "analytics" | "inbox";
type AuthPhase = "checking" | "login" | "ready";

const SECTIONS: Array<{
  id: SectionId;
  label: string;
  short: string;
  icon: typeof Users;
}> = [
  { id: "waitlist", label: "Waitlist & leads", short: "Waitlist", icon: Users },
  { id: "releases", label: "Releases & changelog", short: "Releases", icon: Rocket },
  { id: "site", label: "Site controls", short: "Site", icon: Megaphone },
  { id: "team", label: "Team profiles", short: "Team", icon: UserPlus },
  { id: "analytics", label: "Analytics", short: "Analytics", icon: BarChart3 },
  { id: "inbox", label: "Contact & bug inbox", short: "Inbox", icon: Inbox },
];

export function AdminDashboard({ analytics }: { analytics: AnalyticsData }) {
  const router = useRouter();
  const [active, setActive] = useState<SectionId>("waitlist");
  const [authPhase, setAuthPhase] = useState<AuthPhase>("checking");
  const [configured, setConfigured] = useState(true);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginSubmitting, setLoginSubmitting] = useState(false);

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    if (SECTIONS.some((section) => section.id === hash)) {
      setActive(hash as SectionId);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch(assetPath("/api/admin/session/"), {
          credentials: "same-origin",
          cache: "no-store",
        });
        const data = (await response.json().catch(() => null)) as
          | { authenticated?: boolean; configured?: boolean }
          | null;
        if (cancelled) {
          return;
        }
        setConfigured(data?.configured !== false);
        setAuthPhase(data?.authenticated ? "ready" : "login");
      } catch {
        if (!cancelled) {
          setLoginError("Network error while checking the admin session.");
          setAuthPhase("login");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  function selectSection(id: SectionId) {
    setActive(id);
    window.history.replaceState(null, "", `#${id}`);
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginError("");
    setLoginSubmitting(true);
    try {
      const response = await fetch(assetPath("/api/admin/login/"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ password }),
      });
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;
      if (!response.ok || !data?.ok) {
        setLoginError(data?.error?.trim() || "Could not sign in.");
        return;
      }
      setPassword("");
      setAuthPhase("ready");
      router.refresh();
    } catch {
      setLoginError("Network error while signing in.");
    } finally {
      setLoginSubmitting(false);
    }
  }

  async function handleLogout() {
    setLoginError("");
    try {
      const response = await fetch(assetPath("/api/admin/logout/"), {
        method: "POST",
        credentials: "same-origin",
      });
      if (!response.ok) {
        setLoginError("Could not sign out. Please try again.");
        setAuthPhase("login");
        return;
      }
    } catch {
      setLoginError("Network error while signing out.");
      setAuthPhase("login");
      return;
    }
    setPassword("");
    setActive("waitlist");
    setAuthPhase("login");
  }

  if (authPhase === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0a0a] font-sans text-white selection:bg-white selection:text-black">
        <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.08em] text-white/40 uppercase">
          <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} aria-hidden="true" />
          Checking admin session…
        </p>
      </div>
    );
  }

  if (authPhase === "login") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0a0a] px-4 py-10 font-sans text-white selection:bg-white selection:text-black">
        <div className="w-full max-w-sm">
          <p className="font-mono text-[10px] tracking-[0.12em] text-white/40 uppercase">
            HelpeX / Site admin
          </p>
          <h1 className="mt-2 font-display text-2xl font-medium tracking-[-0.03em] text-white">
            Admin sign in
          </h1>
          <p className="mt-2 text-[13px] leading-relaxed text-white/50">
            Sign in to manage the public helpex.dev site.
          </p>

          <form
            onSubmit={handleLogin}
            className="mt-6 space-y-4 rounded-lg border border-white/10 bg-[#101010] p-4 sm:p-5"
          >
            <Field label="Admin password" htmlFor="admin-password">
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                autoFocus
                disabled={loginSubmitting}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={INPUT_CLASS}
              />
            </Field>

            {!configured && (
              <p className="text-[12px] leading-relaxed text-white/55">
                Admin is not configured on this server. Set ADMIN_PASSWORD and
                ADMIN_SESSION_SECRET first.
              </p>
            )}

            {loginError && (
              <p
                role="alert"
                className="rounded-md border border-white/15 bg-white/[0.04] px-3 py-2 text-[12px] text-white/80"
              >
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loginSubmitting || !configured}
              className={`${BTN_PRIMARY} w-full`}
            >
              {loginSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} aria-hidden="true" />
                  Signing in…
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  Sign in
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] font-sans text-white selection:bg-white selection:text-black">
      <div className="mx-auto flex min-h-screen max-w-[1440px]">
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-white/10 px-5 py-6 md:flex">
          <div className="flex items-baseline gap-2 border-b border-white/10 pb-5">
            <span className="font-display text-xl font-medium tracking-[-0.03em] text-white">
              HELPE<span className="text-white/40">X</span>
            </span>
            <span className="font-mono text-[10px] tracking-[0.1em] text-white/35 uppercase">
              Site admin
            </span>
          </div>

          <p className="mt-5 font-mono text-[10px] tracking-[0.1em] text-white/25 uppercase">
            Sections
          </p>
          <nav aria-label="Admin sections" className="mt-2 flex flex-col gap-0.5">
            {SECTIONS.map((section) => {
              const isActive = active === section.id;
              const Icon = section.icon;
              return (
                <button
                  key={section.id}
                  type="button"
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => selectSection(section.id)}
                  className={`flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-[13px] transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    isActive
                      ? "bg-white font-medium text-black"
                      : "text-white/55 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isActive ? "text-black" : "text-white/40"
                    }`}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span className="truncate">{section.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-auto space-y-3 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-8 w-full items-center gap-2 rounded-md px-2 text-[12px] font-medium text-white/45 transition-colors duration-150 ease-out hover:bg-white/5 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Sign out
            </button>
            <div className="space-y-1.5">
              <p className="font-mono text-[10px] tracking-[0.08em] text-white/30 uppercase">
                helpex.dev / public site
              </p>
              <p className="font-mono text-[10px] leading-relaxed text-white/20">
                Team + analytics persist · other editors local state
              </p>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0a0a0a]/95 backdrop-blur md:hidden">
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-lg font-medium tracking-[-0.02em] text-white">
                  HELPE<span className="text-white/40">X</span>
                </span>
                <span className="font-mono text-[9px] tracking-[0.1em] text-white/35 uppercase">
                  Site admin
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-7 items-center gap-1.5 rounded-md border border-white/15 px-2 text-[11px] font-medium text-white/60 transition-colors duration-150 hover:border-white/30 hover:text-white"
              >
                <LogOut className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                Sign out
              </button>
            </div>

            <nav
              aria-label="Admin sections (mobile)"
              className="flex gap-1.5 overflow-x-auto px-3 pb-2.5"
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
                        ? "bg-white text-black"
                        : "border border-white/15 text-white/55 hover:border-white/30 hover:text-white"
                    }`}
                  >
                    <Icon
                      className={`h-3 w-3 ${isActive ? "text-black" : "text-white/40"}`}
                      strokeWidth={1.75}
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
            className="min-w-0 flex-1 scroll-mt-4 px-4 py-6 focus:outline-none sm:px-7 sm:py-7 lg:px-9 lg:py-8"
          >
            <div className="mx-auto max-w-6xl">
              <section hidden={active !== "waitlist"} aria-label="Waitlist and leads">
                <WaitlistSection />
              </section>
              <section hidden={active !== "releases"} aria-label="Releases and changelog">
                <ReleasesSection />
              </section>
              <section hidden={active !== "site"} aria-label="Site controls">
                <SiteControlsSection />
              </section>
              <section hidden={active !== "team"} aria-label="Team profiles">
                <TeamSection
                  onUnauthorized={() => {
                    setPassword("");
                    setAuthPhase("login");
                  }}
                />
              </section>
              <section hidden={active !== "analytics"} aria-label="Analytics">
                <AnalyticsSection data={analytics} />
              </section>
              <section hidden={active !== "inbox"} aria-label="Contact and bug inbox">
                <InboxSection />
              </section>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
