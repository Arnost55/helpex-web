"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Cpu, ExternalLink, Info, Monitor, Server, ShieldAlert, Terminal } from "lucide-react";

type PlatformKey = "desktop" | "raspberry-pi" | "linux";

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

const PLATFORMS: PlatformSpec[] = [
  {
    key: "desktop",
    label: "Desktop",
    subtitle: "Windows / macOS",
    target: "desktop-x86_64-arm64",
    icon: Monitor,
    summary:
      "Native Slint UI binary target built for responsive local-first workflows without shipping a bundled browser runtime.",
    specs: [
      { label: "UI target", value: "Native Slint binary" },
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
    key: "raspberry-pi",
    label: "Raspberry Pi",
    subtitle: "ARM64 / Pi 4 & 5",
    target: "linux-arm64-rpi",
    icon: Cpu,
    summary:
      "Headless HelpeX Core service for always-on home hardware, paired with an optional remote Slint or web companion.",
    specs: [
      { label: "Mode", value: "Headless Core + remote UI" },
      { label: "Hardware", value: "Raspberry Pi 4 / 5 (ARM64)" },
      { label: "Footprint", value: "Low-memory runtime target" },
    ],
    notes: [
      "Designed to run continuously on modest ARM64 boards without a heavy desktop shell.",
      "Remote access uses authenticated gateway tokens over a private LAN or TLS tunnel.",
      "On-device models are optional; route inference to a separate host when needed.",
    ],
    command: "sha256sum helpex-v0.4-alpha-linux-arm64-rpi.tar.zst",
  },
  {
    key: "linux",
    label: "Linux",
    subtitle: "x86_64 / ARM64",
    target: "linux-x86_64-arm64",
    icon: Server,
    summary:
      "AppImage and native binary targets with optional systemd supervision and loopback-only defaults.",
    specs: [
      { label: "Packaging", value: "AppImage / native binary" },
      { label: "Service", value: "Optional systemd unit" },
      { label: "Default bind", value: "127.0.0.1 (loopback)" },
    ],
    notes: [
      "Binds to 127.0.0.1 by default; LAN exposure requires explicit operator opt-in.",
      "Runs cleanly as a user service or dedicated least-privilege systemd unit.",
      "Permission boundary stays separated from the agent reasoning loop.",
    ],
    command: "sha256sum helpex-v0.4-alpha-linux-x86_64-arm64.tar.zst",
  },
];

export function ReleaseTabs() {
  const [activeKey, setActiveKey] = useState<PlatformKey>("desktop");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const copyTimer = useRef<number | null>(null);

  const activeIndex = PLATFORMS.findIndex((p) => p.key === activeKey);
  const current = PLATFORMS[activeIndex] ?? PLATFORMS[0];

  useEffect(() => {
    return () => {
      if (copyTimer.current !== null) {
        window.clearTimeout(copyTimer.current);
      }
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
      await navigator.clipboard.writeText(current.command);
      setCopyState("copied");
      clearCopyTimer();
      copyTimer.current = window.setTimeout(() => setCopyState("idle"), 1800);
    } catch {
      setCopyState("error");
    }
  }

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-xl border border-hx-border bg-hx-surface text-hx-ink">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hx-border bg-hx-bg px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-sm font-semibold text-hx-ink">v0.4-alpha</span>
            <span className="text-hx-border-hover">·</span>
            <span className="font-mono text-xs text-hx-muted">Private Alpha · Source Build</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-hx-amber/40 bg-hx-amber/10 px-3 py-1 font-mono text-[11px] font-medium text-hx-amber">
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
            Pending public release
          </span>
        </div>

        <div className="p-5 sm:p-6">
          <div
            role="tablist"
            aria-label="Release platform targets"
            aria-orientation="horizontal"
            className="grid grid-cols-1 gap-2 sm:grid-cols-3"
          >
            {PLATFORMS.map((platform, i) => {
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
                    let next = i;
                    if (event.key === "ArrowRight") next = (i + 1) % PLATFORMS.length;
                    else if (event.key === "ArrowLeft")
                      next = (i - 1 + PLATFORMS.length) % PLATFORMS.length;
                    else if (event.key === "Home") next = 0;
                    else if (event.key === "End") next = PLATFORMS.length - 1;
                    else return;
                    event.preventDefault();
                    const nextKey = PLATFORMS[next].key;
                    selectPlatform(nextKey);
                    document.getElementById(`release-tab-${nextKey}`)?.focus();
                  }}
                  className={`flex min-h-16 items-center gap-3 rounded-lg border px-4 py-3 text-left transition-all duration-150 motion-safe:hover:-translate-y-0.5 ${
                    isSelected
                      ? "border-hx-amber bg-hx-surface-hover text-hx-ink"
                      : "border-hx-border bg-hx-bg text-hx-muted hover:border-hx-border-hover hover:text-hx-ink"
                  } ${FOCUS_RING}`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border ${
                      isSelected
                        ? "border-hx-amber/40 bg-hx-amber/10 text-hx-amber"
                        : "border-hx-border bg-hx-surface text-hx-muted"
                    }`}
                  >
                    <PlatformIcon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-sm font-semibold text-hx-ink">
                      {platform.label}
                    </span>
                    <span className="block truncate font-mono text-[11px] text-hx-muted">
                      {platform.subtitle}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {PLATFORMS.map((platform) => {
            const isActive = platform.key === activeKey;
            const PlatformIcon = platform.icon;
            return (
              <div
                key={platform.key}
                role="tabpanel"
                id={`release-panel-${platform.key}`}
                aria-labelledby={`release-tab-${platform.key}`}
                hidden={!isActive}
                className="mt-5 space-y-5 rounded-xl border border-hx-border bg-hx-bg p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-hx-amber/30 bg-hx-amber/10 text-hx-amber">
                      <PlatformIcon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-hx-ink">
                        {platform.label}{" "}
                        <span className="font-mono text-xs font-normal text-hx-muted">
                          ({platform.subtitle})
                        </span>
                      </h3>
                      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-hx-muted">
                        {platform.summary}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-md border border-hx-border bg-hx-surface px-2.5 py-1 font-mono text-[11px] text-hx-muted">
                    {platform.target}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {platform.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="rounded-lg border border-hx-border bg-hx-surface px-3.5 py-3"
                    >
                      <div className="font-mono text-[11px] uppercase tracking-wider text-hx-muted">
                        {spec.label}
                      </div>
                      <div className="mt-1 text-sm font-medium text-hx-ink">{spec.value}</div>
                    </div>
                  ))}
                </div>

                <ul className="space-y-2 text-sm text-hx-muted">
                  {platform.notes.map((note) => (
                    <li key={note} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-hx-green"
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
                  className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-hx-ink transition-colors duration-150 hover:text-hx-amber"
                >
                  View source on GitHub
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>

                <div className="overflow-hidden rounded-lg border border-hx-border bg-hx-surface">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hx-border px-3.5 py-2">
                    <div className="flex items-center gap-2 font-mono text-[11px] text-hx-muted">
                      <Terminal className="h-3.5 w-3.5 text-hx-amber" aria-hidden="true" />
                      <span>SHA-256 verification</span>
                    </div>
                    <span className="rounded bg-hx-amber/10 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-hx-amber">
                      PENDING PUBLIC RELEASE
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 px-3.5 py-3">
                    <code className="min-w-0 flex-1 overflow-x-auto font-mono text-xs text-hx-ink">
                      {platform.command}
                    </code>
                    <button
                      type="button"
                      onClick={copyCommand}
                      aria-label={
                        copyState === "copied"
                          ? "Verification command copied"
                          : "Copy SHA-256 verification command"
                      }
                      className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-md border border-hx-border bg-hx-bg px-2.5 py-1.5 font-mono text-[11px] text-hx-ink transition-colors duration-150 hover:border-hx-border-hover hover:bg-hx-surface-hover ${FOCUS_RING}`}
                    >
                      {copyState === "copied" ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-hx-green" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-hx-muted" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-start gap-2 border-t border-hx-border bg-hx-bg/70 px-3.5 py-2.5 font-mono text-[11px] text-hx-muted">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-hx-muted" aria-hidden="true" />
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
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-hx-border bg-hx-surface p-5 text-hx-ink">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
          <h3 className="font-display text-sm font-semibold text-hx-ink">
            Runtime footprint target
          </h3>
          <span className="font-mono text-[11px] text-hx-muted">
            Design target — not a benchmark
          </span>
        </div>
        <p className="text-sm leading-relaxed text-hx-muted">
          HelpeX targets a native Slint desktop UI that avoids bundling a browser runtime. No
          measured RAM figure is published yet, so treat footprint claims as design goals rather
          than benchmarks.
        </p>
      </div>
    </div>
  );
}
