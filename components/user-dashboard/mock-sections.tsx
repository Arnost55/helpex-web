"use client";

import { useState } from "react";
import Link from "@/components/site-link";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Mail,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import type {
  MockActivityItem,
  MockClerkUser,
  MockUserRelease,
  MockWaitlistInfo,
} from "@/lib/user-dashboard-mock";

export type DashboardSectionId = "overview" | "access" | "downloads" | "account";

export function getMockInitials(user: MockClerkUser): string {
  return `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase();
}

export function MockAvatar({ user, size = "md" }: { user: MockClerkUser; size?: "sm" | "md" | "lg" }) {
  const dimension =
    size === "lg" ? "h-16 w-16 text-lg" : size === "sm" ? "h-8 w-8 text-[11px]" : "h-10 w-10 text-sm";

  if (user.imageUrl) {
    return (
      <img
        src={user.imageUrl}
        alt={`Avatar of ${user.fullName}`}
        width={64}
        height={64}
        className={`${dimension} shrink-0 rounded-full border border-hx-border object-cover`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${dimension} flex shrink-0 items-center justify-center rounded-full border border-hx-border bg-hx-surface-subtle font-display font-medium text-hx-ink`}
    >
      {getMockInitials(user)}
    </div>
  );
}

export function OverviewSection({
  user,
  waitlist,
  releases,
  activity,
  onNavigate,
}: {
  user: MockClerkUser;
  waitlist: MockWaitlistInfo;
  releases: MockUserRelease[];
  activity: MockActivityItem[];
  onNavigate: (section: DashboardSectionId) => void;
}) {
  const latest = releases[0];

  return (
    <div>
      <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-hx-muted">Overview</p>
      <h1 className="mt-2 font-display text-3xl font-medium tracking-[-0.03em] text-hx-ink sm:text-[34px]">
        Welcome back, {user.firstName}.
      </h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-hx-ink-secondary">
        Your private-alpha snapshot: waitlist status, build access, and recent
        account activity.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-hx-border bg-hx-border lg:grid-cols-4">
        {[
          { label: "Waitlist status", value: waitlist.status },
          { label: "Plan", value: user.plan },
          { label: "Builds available", value: String(releases.length) },
          { label: "Invite code", value: waitlist.inviteCode },
        ].map((cell) => (
          <div key={cell.label} className="bg-hx-surface p-4 sm:p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-hx-muted">
              {cell.label}
            </p>
            <p className="mt-1.5 font-display text-xl font-medium tracking-[-0.02em] text-hx-ink tabular-nums">
              {cell.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <div className="hx-panel rounded-2xl p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3 border-b border-hx-border pb-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-hx-amber">
                Early access
              </p>
              <h2 className="mt-1 font-display text-lg font-medium tracking-[-0.02em] text-hx-ink">
                You&rsquo;re invited
              </h2>
              <p className="mt-1 text-sm text-hx-ink-secondary">
                Redeem code <span className="font-mono text-hx-ink">{waitlist.inviteCode}</span> to open build access.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-hx-amber/30 bg-hx-amber-soft px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-hx-amber">
              {waitlist.status}
            </span>
          </div>

          <ol className="mt-4 space-y-3">
            {waitlist.steps.slice(0, 3).map((step) => (
              <li key={step.label} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                    step.state === "done"
                      ? "border-hx-green bg-hx-green-soft text-hx-green"
                      : step.state === "current"
                        ? "border-hx-amber bg-hx-amber-soft text-hx-amber"
                        : "border-hx-border bg-hx-surface text-hx-muted"
                  }`}
                >
                  {step.state === "done" ? (
                    <Check className="h-2.5 w-2.5" strokeWidth={2} />
                  ) : null}
                </span>
                <div>
                  <p className="text-sm font-medium text-hx-ink">
                    {step.label}{" "}
                    <span className="font-mono text-[10px] font-normal text-hx-muted">
                      · {step.date}
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-hx-ink-secondary">
                    {step.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <button
            type="button"
            onClick={() => onNavigate("access")}
            className="hx-btn-secondary mt-5 !min-h-10 !px-4 !text-sm"
          >
            Open early access
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="hx-panel rounded-2xl p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-hx-muted">
                  Latest build
                </p>
                <p className="mt-1 font-display text-lg font-medium text-hx-ink">
                  v{latest.version}
                </p>
              </div>
              <span className="rounded-full border border-hx-border bg-hx-surface-subtle px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-hx-ink-secondary">
                {latest.channel}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-hx-ink-secondary">
              {latest.highlights[0]}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate("downloads")}
                className="hx-btn-primary !min-h-10 !px-4 !text-sm"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                Show downloads
              </button>
            </div>
          </div>

          <div className="hx-panel rounded-2xl p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-hx-muted">
              Recent activity
            </p>
            <ul className="mt-3 divide-y divide-hx-border/70 text-sm">
              {activity.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div>
                    <p className="text-[13px] font-medium text-hx-ink">{item.label}</p>
                    <p className="text-xs text-hx-ink-secondary">{item.detail}</p>
                  </div>
                  <span className="font-mono text-[10px] whitespace-nowrap text-hx-muted">
                    {item.date}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export function EarlyAccessSection({ waitlist }: { waitlist: MockWaitlistInfo }) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  async function copyCode() {
    if (!navigator.clipboard?.writeText) {
      setCopyState("error");
      return;
    }
    try {
      await navigator.clipboard.writeText(waitlist.inviteCode);
      setCopyState("copied");
      window.setTimeout(() => setCopyState("idle"), 1600);
    } catch {
      setCopyState("error");
    }
  }

  return (
    <div>
      <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-hx-muted">
        Early access
      </p>
      <h1 className="mt-2 font-display text-3xl font-medium tracking-[-0.03em] text-hx-ink sm:text-[34px]">
        Your invite
      </h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-hx-ink-secondary">
        You were invited from the waitlist. Keep this code handy when you open
        build access on your local host.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
        <div className="hx-panel rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hx-border pb-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-hx-muted">
                Private-alpha invite
              </p>
              <p className="mt-1 font-display text-xl font-medium text-hx-ink">
                {waitlist.inviteCode}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-hx-amber/30 bg-hx-amber-soft px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-hx-amber">
              {waitlist.status}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={copyCode}
              className="hx-btn-primary !min-h-10 !px-4 !text-sm"
            >
              {copyState === "copied" ? (
                <Check className="h-3.5 w-3.5 text-hx-green" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
              )}
              {copyState === "copied" ? "Code copied" : "Copy invite code"}
            </button>
            <Link href="/contact/" className="hx-btn-secondary !min-h-10 !px-4 !text-sm">
              <Mail className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
              Contact the team
            </Link>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-hx-muted" aria-live="polite">
            {copyState === "error"
              ? `Clipboard unavailable. Copy the code manually: ${waitlist.inviteCode}`
              : copyState === "copied"
                ? "Invite code copied to clipboard."
                : "The invite code is illustrative in this mockup."}
          </p>
        </div>

        <div className="hx-panel rounded-2xl p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-hx-muted">
            Waitlist details
          </p>
          <dl className="mt-3 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-4 border-b border-hx-border pb-2.5">
              <dt className="text-hx-muted">Source</dt>
              <dd className="font-mono text-xs text-hx-ink">{waitlist.source}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-b border-hx-border pb-2.5">
              <dt className="text-hx-muted">Joined</dt>
              <dd className="text-hx-ink">{waitlist.joinedAt}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-hx-muted">Invited</dt>
              <dd className="text-hx-ink">{waitlist.invitedAt}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="hx-panel mt-4 rounded-2xl p-5 sm:p-6">
        <h2 className="font-display text-lg font-medium tracking-[-0.02em] text-hx-ink">
          Your path to the first session
        </h2>
        <ol className="mt-4 divide-y divide-hx-border/70">
          {waitlist.steps.map((step, index) => (
            <li key={step.label} className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <span className="font-mono text-[11px] tabular-nums text-hx-muted">
                  0{index + 1}
                </span>
                <div>
                  <p className="text-sm font-medium text-hx-ink">
                    {step.label}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-hx-ink-secondary">
                    {step.detail}
                  </p>
                </div>
              </div>
              <span
                className={`font-mono text-[10px] uppercase tracking-[0.06em] ${
                  step.state === "current" ? "text-hx-amber" : "text-hx-muted"
                }`}
              >
                {step.date}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export function DownloadsSection({ releases }: { releases: MockUserRelease[] }) {
  return (
    <div>
      <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-hx-muted">
        Downloads
      </p>
      <h1 className="mt-2 font-display text-3xl font-medium tracking-[-0.03em] text-hx-ink sm:text-[34px]">
        Build access
      </h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-hx-ink-secondary">
        Signed desktop builds for invited alpha users. Links below are
        illustrative mockup data.
      </p>

      <ul className="mt-6 space-y-4">
        {releases.map((release) => (
          <li key={release.id} className="hx-panel hx-hover-lift rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl font-medium tracking-[-0.02em] text-hx-ink">
                    v{release.version}
                  </h2>
                  <span
                    className={`rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] ${
                      release.channel === "stable"
                        ? "border-hx-ink bg-hx-ink text-hx-bg"
                        : "border-hx-border-hover bg-hx-surface-subtle text-hx-ink-secondary"
                    }`}
                  >
                    {release.channel}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-hx-muted">
                  Released {release.releasedAt}
                </p>
              </div>
              <ShieldCheck className="h-4 w-4 text-hx-muted" strokeWidth={1.6} aria-hidden="true" />
            </div>

            <ul className="mt-4 space-y-1.5 text-sm leading-relaxed text-hx-ink-secondary">
              {release.highlights.map((highlight) => (
                <li key={highlight} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-hx-amber" aria-hidden="true" />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-hx-border pt-4">
              {release.downloads.map((download) => (
                <a
                  key={download.os}
                  href={download.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-hx-download
                  className="hx-btn-secondary !min-h-10 !px-4 !text-sm"
                >
                  <Download className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                  {download.os}
                  <ExternalLink className="h-3 w-3 text-hx-muted" strokeWidth={1.6} aria-hidden="true" />
                </a>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AccountSection({
  user,
  onSignOut,
}: {
  user: MockClerkUser;
  onSignOut: () => void;
}) {
  return (
    <div>
      <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-hx-muted">
        Account
      </p>
      <h1 className="mt-2 font-display text-3xl font-medium tracking-[-0.03em] text-hx-ink sm:text-[34px]">
        Profile &amp; security
      </h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-hx-ink-secondary">
        How a signed-in HelpeX user profile will look when Clerk is connected.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
        <div className="hx-panel rounded-2xl p-5 sm:p-6">
          <div className="flex items-start gap-4 border-b border-hx-border pb-4">
            <MockAvatar user={user} size="lg" />
            <div className="min-w-0">
              <h2 className="font-display text-xl font-medium tracking-[-0.02em] text-hx-ink">
                {user.fullName}
              </h2>
              <p className="mt-0.5 font-mono text-xs break-all text-hx-ink-secondary">
                {user.primaryEmail}
              </p>
              <span className="mt-2 inline-flex items-center rounded-full border border-hx-border bg-hx-surface-subtle px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-hx-muted">
                {user.plan}
              </span>
            </div>
          </div>

          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hx-border pb-2.5">
              <dt className="text-hx-muted">Clerk user ID</dt>
              <dd className="font-mono text-[11px] break-all text-hx-ink-secondary">
                {user.id}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-b border-hx-border pb-2.5">
              <dt className="text-hx-muted">Member since</dt>
              <dd className="text-hx-ink">{user.createdAt}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-hx-muted">Sign-in provider</dt>
              <dd className="text-hx-ink">Clerk · email</dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button type="button" disabled className="hx-btn-secondary !min-h-10 !px-4 !text-sm">
              Manage account (Clerk placeholder)
            </button>
            <button type="button" onClick={onSignOut} className="hx-btn-secondary !min-h-10 !px-4 !text-sm">
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
              Sign out (mock)
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="hx-panel rounded-2xl p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-hx-muted">
              Active session
            </p>
            <p className="mt-2 text-sm font-medium text-hx-ink">This browser</p>
            <p className="mt-1 text-xs leading-relaxed text-hx-ink-secondary">
              Mock session only. With Clerk, sessions are managed by Clerk&apos;s
              session and user components.
            </p>
          </div>

          <div className="rounded-2xl border border-hx-border bg-hx-surface-subtle p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-hx-muted">
              Clerk integration note
            </p>
            <p className="mt-2 text-xs leading-relaxed text-hx-ink-secondary">
              The mock user follows a Clerk-shaped object:{" "}
              <span className="font-mono text-hx-ink">id</span>,{" "}
              <span className="font-mono text-hx-ink">firstName</span>,{" "}
              <span className="font-mono text-hx-ink">lastName</span>,{" "}
              <span className="font-mono text-hx-ink">primaryEmail</span>,{" "}
              <span className="font-mono text-hx-ink">imageUrl</span>. Swap this
              boundary with Clerk&apos;s SignIn/SignedIn/UserButton when the
              keys are added.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
