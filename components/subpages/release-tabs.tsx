"use client";

import { useEffect, useRef, useState } from "react";
import { assetPath } from "@/lib/asset-path";
import {
  Check,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  Info,
  Monitor,
  Server,
} from "lucide-react";

type PlatformKey = "desktop" | "arm-board" | "linux";

interface PlatformSpec {
  key: PlatformKey;
  label: string;
  subtitle: string;
  target: string;
  icon: typeof Monitor;
  summary: string;
  specs: Array<{ label: string; value: string }>;
  notes: string[];
  command: string;
}

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-hx-amber focus-visible:outline-offset-2";

interface ReleaseDownloads {
  windows?: string;
  macos?: string;
  linux?: string;
}

interface PublishedRelease {
  id: string;
  version: string;
  channel: "stable" | "beta";
  releasedAt: string;
  downloads: ReleaseDownloads;
  changelog: string;
}

const DOWNLOAD_TARGETS: Array<{
  key: keyof ReleaseDownloads;
  label: string;
}> = [
  { key: "windows", label: "Windows" },
  { key: "macos", label: "macOS" },
  { key: "linux", label: "Linux" },
];

const PLATFORMS: PlatformSpec[] = [
  {
    key: "desktop",
    label: "Desktop",
    subtitle: "Windows / macOS",
    target: "desktop-x86_64-arm64",
    icon: Monitor,
    summary:
      "Native desktop UI binary target built for responsive local-first workflows without shipping a bundled browser runtime.",
    specs: [
      { label: "UI target", value: "Native desktop binary" },
      { label: "Planning target", value: "8 GB RAM · 2+ CPU cores" },
      { label: "Binding", value: "Localhost (127.0.0.1)" },
    ],
    notes: [
      "Local-first setup: conversation history and settings stay on your machine.",
      "Optional provider adapters are configured explicitly by the operator.",
      "Source build required during Private Alpha — no public installer published yet.",
    ],
    command: "sha256sum helpex-v0.4-alpha-desktop-x86_64-arm64.tar.zst",
  },
  {
    key: "arm-board",
    label: "ARM board",
    subtitle: "ARM64 / low-power",
    target: "linux-arm64-sbc",
    icon: Cpu,
    summary:
      "Headless HelpeX Core service for always-on home hardware, paired with an optional remote desktop or web companion.",
    specs: [
      { label: "Mode", value: "Headless Core + remote UI" },
      { label: "Hardware", value: "ARM64 single-board computer" },
      { label: "Footprint", value: "Low-memory runtime target" },
    ],
    notes: [
      "Designed to run continuously on modest ARM64 boards without a heavy desktop shell.",
      "Remote access uses authenticated gateway tokens over a private LAN or TLS tunnel.",
      "On-device models are optional; route inference to a separate host when needed.",
    ],
    command: "sha256sum helpex-v0.4-alpha-linux-arm64-sbc.tar.zst",
  },
  {
    key: "linux",
    label: "Linux",
    subtitle: "x86_64 / ARM64",
    target: "linux-x86_64-arm64",
    icon: Server,
    summary:
      "Portable and native binary targets with optional service supervision and loopback-only defaults.",
    specs: [
      { label: "Packaging", value: "Portable / native binary" },
      { label: "Service", value: "Optional service unit" },
      { label: "Default bind", value: "127.0.0.1 (loopback)" },
    ],
    notes: [
      "Binds to 127.0.0.1 by default; LAN exposure requires explicit operator opt-in.",
      "Runs cleanly as a user service or dedicated least-privilege service unit.",
      "Permission boundary stays separated from the agent reasoning loop.",
    ],
    command: "sha256sum helpex-v0.4-alpha-linux-x86_64-arm64.tar.zst",
  },
];

export function ReleaseTabs() {
  const [activeKey, setActiveKey] = useState<PlatformKey>("desktop");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const copyTimer = useRef<number | null>(null);
  const [latest, setLatest] = useState<PublishedRelease | null>(null);

  const active = PLATFORMS.find((platform) => platform.key === activeKey) ?? PLATFORMS[0];

  useEffect(() => {
    return () => {
      if (copyTimer.current !== null) {
        window.clearTimeout(copyTimer.current);
      }
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadPublishedReleases() {
      try {
        const response = await fetch(assetPath("/api/site/releases/"), {
          headers: { Accept: "application/json" },
          credentials: "same-origin",
          cache: "no-store",
        });
        if (!response.ok) {
          return;
        }
        const data = (await response.json()) as { releases: PublishedRelease[] };
        if (!cancelled && Array.isArray(data.releases) && data.releases.length > 0) {
          setLatest(data.releases[0]);
        }
      } catch {
        // Availability stays at the platform-targets baseline when the API is down.
      }
    }
    void loadPublishedReleases();
    return () => {
      cancelled = true;
    };
  }, []);

  function clearCopyTimer() {
    if (copyTimer.current !== null) {
      window.clearTimeout(copyTimer.current);
      copyTimer.current = null;
    }
  }

  function selectPlatform(key: PlatformKey) {
    clearCopyTimer();
    setActiveKey(key);
    setCopyState("idle");
  }

  async function copyCommand() {
    if (!navigator.clipboard?.writeText) {
      setCopyState("error");
      return;
    }
    try {
      await navigator.clipboard.writeText(active.command);
      setCopyState("copied");
      clearCopyTimer();
      copyTimer.current = window.setTimeout(() => setCopyState("idle"), 1800);
    } catch {
      setCopyState("error");
    }
  }

  return (
    <div className="space-y-5">
      {latest && (
        <div className="hx-panel overflow-hidden rounded-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hx-border bg-hx-surface-subtle px-5 py-3.5 sm:px-6">
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-2 font-mono text-xs text-hx-ink tabular-nums">
                <span className="h-1.5 w-1.5 rounded-full bg-hx-green" aria-hidden="true" />
                v{latest.version}
              </span>
              <span className="text-hx-border-strong" aria-hidden="true">
                ·
              </span>
              <span className="uppercase font-mono text-[11px] tracking-[0.06em] text-hx-muted">
                {latest.channel} channel
              </span>
              {latest.releasedAt && (
                <>
                  <span className="text-hx-border-strong" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-xs text-hx-muted tabular-nums">
                    {latest.releasedAt.slice(0, 10)}
                  </span>
                </>
              )}
            </div>
            <span className="font-mono text-xs text-hx-muted">Published release</span>
          </div>

          <div className="space-y-5 bg-hx-surface p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2.5">
              {DOWNLOAD_TARGETS.map((target) => {
                const href = latest.downloads[target.key];
                if (!href || !href.trim()) {
                  return null;
                }
                return (
                  <a
                    key={target.key}
                    href={href}
                    data-hx-download
                    download
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-10 items-center gap-2 rounded-md border border-hx-amber/30 bg-hx-amber/10 px-3.5 text-sm font-medium text-hx-ink transition-colors duration-150 ease-out hover:border-hx-amber/50 hover:bg-hx-amber/20 ${FOCUS_RING}`}
                  >
                    <Download className="h-4 w-4 text-hx-amber" strokeWidth={1.6} aria-hidden="true" />
                    Download for {target.label}
                  </a>
                );
              })}
            </div>

            {latest.changelog.trim() ? (
              <div className="hx-panel-well overflow-hidden rounded-2xl">
                <div className="border-b border-white/10 bg-hx-surface/[0.04] px-4 py-2.5">
                  <span className="font-mono text-xs text-white/65">Changelog</span>
                </div>
                <p className="whitespace-pre-wrap px-4 py-3.5 text-sm leading-relaxed text-[#f4f3ef]">
                  {latest.changelog}
                </p>
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-hx-muted">
                This release has no changelog text yet.
              </p>
            )}
          </div>
        </div>
      )}

      <div className="hx-panel overflow-hidden rounded-3xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hx-border bg-hx-surface-subtle px-5 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="inline-flex items-center gap-2 font-mono text-xs text-hx-ink tabular-nums">
              <span className="h-1.5 w-1.5 rounded-full bg-hx-green" aria-hidden="true" />
              v0.4-alpha
            </span>
            <span className="text-hx-border-strong" aria-hidden="true">
              ·
            </span>
            <span className="text-xs text-hx-ink-secondary">Private alpha · source build</span>
          </div>
          <span className="font-mono text-xs text-hx-muted">
            {latest
              ? `Latest release v${latest.version} published`
              : "No public installer or checksum yet"}
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Release platform targets"
          aria-orientation="horizontal"
          className="flex gap-7 overflow-x-auto border-b border-hx-border bg-hx-surface px-5 sm:px-6"
        >
          {PLATFORMS.map((platform, index) => {
            const isSelected = platform.key === activeKey;
            const PlatformIcon = platform.icon;
            return (
              <button
                key={platform.key}
                type="button"
                role="tab"
                id={`release-tab-${platform.key}`}
                aria-selected={isSelected}
                aria-controls={`release-panel-${platform.key}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => selectPlatform(platform.key)}
                onKeyDown={(event) => {
                  let next = index;
                  if (event.key === "ArrowRight")
                    next = (index + 1) % PLATFORMS.length;
                  else if (event.key === "ArrowLeft")
                    next = (index - 1 + PLATFORMS.length) % PLATFORMS.length;
                  else if (event.key === "Home") next = 0;
                  else if (event.key === "End") next = PLATFORMS.length - 1;
                  else return;
                  event.preventDefault();
                  const nextKey = PLATFORMS[next].key;
                  selectPlatform(nextKey);
                  document.getElementById(`release-tab-${nextKey}`)?.focus();
                }}
                className={[
                  "inline-flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-0 text-sm font-medium transition-colors duration-150 ease-out",
                  isSelected
                    ? "border-hx-amber text-hx-ink"
                    : "border-transparent text-hx-muted hover:text-hx-ink-secondary",
                  FOCUS_RING,
                ].join(" ")}
              >
                <PlatformIcon
                  className={`h-4 w-4 ${isSelected ? "text-hx-amber" : "text-hx-muted"}`}
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                {platform.label}
              </button>
            );
          })}
        </div>

        {PLATFORMS.map((platform) => {
          const isActive = platform.key === activeKey;
          return (
            <div
              key={platform.key}
              role="tabpanel"
              id={`release-panel-${platform.key}`}
              aria-labelledby={`release-tab-${platform.key}`}
              hidden={!isActive}
              className="bg-hx-surface p-5 sm:p-7"
            >
              <div className={isActive ? "hx-enter-soft space-y-6" : "space-y-6"}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl font-medium tracking-[-0.02em] text-hx-ink">
                    {platform.label}{" "}
                    <span className="font-sans text-sm font-normal text-hx-muted">
                      {platform.subtitle}
                    </span>
                  </h3>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-hx-ink-secondary">
                    {platform.summary}
                  </p>
                </div>
                <span className="rounded-md border border-hx-border bg-hx-surface-subtle px-2.5 py-1 font-mono text-xs text-hx-ink-secondary">
                  {platform.target}
                </span>
              </div>

              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {platform.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-xl border border-hx-border bg-hx-surface-subtle p-4"
                  >
                    <dt className="font-mono text-[11px] uppercase tracking-[0.06em] text-hx-muted">
                      {spec.label}
                    </dt>
                    <dd className="mt-1.5 text-sm font-medium text-hx-ink tabular-nums">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <ul className="space-y-2.5 text-sm leading-relaxed text-hx-ink-secondary">
                {platform.notes.map((note) => (
                  <li key={note} className="flex items-start gap-2.5">
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-hx-border-strong"
                      aria-hidden="true"
                    />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>

              <a
                href="https://github.com/helpex-dev/helpex"
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-10 items-center gap-2 text-sm font-medium text-hx-ink underline decoration-hx-border-strong underline-offset-4 transition-colors duration-150 ease-out hover:decoration-hx-amber ${FOCUS_RING}`}
              >
                View source repository
                <ExternalLink className="h-4 w-4 text-hx-muted" strokeWidth={1.6} aria-hidden="true" />
              </a>

              <div className="hx-panel-well overflow-hidden rounded-2xl">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-hx-surface/[0.04] px-4 py-2.5">
                  <span className="font-mono text-xs text-white/65">
                    SHA-256 verification
                  </span>
                  <button
                    type="button"
                    onClick={copyCommand}
                    aria-label={
                      copyState === "copied"
                        ? "Verification command copied"
                        : "Copy SHA-256 verification command"
                    }
                    className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-md border border-white/15 bg-hx-surface/10 px-3 py-1 font-mono text-xs text-[#f4f3ef] transition-colors duration-150 ease-out hover:border-white/25 hover:bg-hx-surface/15 ${FOCUS_RING}`}
                  >
                    {copyState === "copied" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#4cc38a]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-white/70" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="px-4 py-3.5">
                  <code className="block overflow-x-auto font-mono text-xs leading-relaxed text-[#f4f3ef] tabular-nums">
                    {platform.command}
                  </code>
                </div>

                <div className="flex items-start gap-2 border-t border-white/10 bg-hx-surface/[0.03] px-4 py-3 font-mono text-xs leading-relaxed text-white/60">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span aria-live="polite">
                    {copyState === "error"
                      ? "Clipboard unavailable. Select and copy the verification command manually."
                      : copyState === "copied"
                        ? "Verification command copied to clipboard."
                        : "Checksums are published alongside signed release builds. No pre-built public binary or hash is shipped yet."}
                  </span>
                </div>
              </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="hx-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-medium text-hx-ink">
            Runtime footprint target
          </h3>
          <span className="rounded-md border border-hx-border bg-hx-surface-subtle px-2 py-0.5 font-mono text-[11px] text-hx-muted">
            Design target, not a benchmark
          </span>
        </div>
        <p className="mt-2.5 text-sm leading-relaxed text-hx-ink-secondary">
          HelpeX targets a native desktop UI that avoids bundling a
          browser runtime. No measured RAM figure is published yet, so treat
          footprint claims as design goals rather than benchmarks.
        </p>
      </div>
    </div>
  );
}
