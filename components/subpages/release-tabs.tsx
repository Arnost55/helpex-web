"use client";

import { useState } from "react";
import { Check, Copy, Cpu, Info, Monitor, Server, ShieldAlert, Terminal } from "lucide-react";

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
  "focus-visible:outline-2 focus-visible:outline-[#D97706] focus-visible:outline-offset-2";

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
      { label: "Recommended", value: "8 GB RAM · 2+ CPU cores" },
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

  const activeIndex = PLATFORMS.findIndex((p) => p.key === activeKey);
  const current = PLATFORMS[activeIndex] ?? PLATFORMS[0];
  const CurrentIcon = current.icon;

  function selectPlatform(key: PlatformKey) {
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
    } catch {
      setCopyState("error");
    }
  }

  return (
    <div className="space-y-6">
      {/* Versioned release card */}
      <div className="overflow-hidden rounded-xl border border-[#2A2A27] bg-[#181816] text-[#F4F3EF]">
        {/* Card header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2A2A27] bg-[#111110] px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-sm font-semibold text-[#F4F3EF]">v0.4-alpha</span>
            <span className="text-[#44443F]">·</span>
            <span className="font-mono text-xs text-[#9A9993]">Private Alpha · Source Build</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D97706]/40 bg-[#D97706]/10 px-3 py-1 font-mono text-[11px] font-medium text-[#D97706]">
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
            Pending public release
          </span>
        </div>

        <div className="p-5 sm:p-6">
          {/* Platform tablist */}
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
                  className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-left transition-all duration-150 motion-safe:hover:-translate-y-0.5 ${
                    isSelected
                      ? "border-[#D97706] bg-[#1F1F1C] text-[#F4F3EF]"
                      : "border-[#2A2A27] bg-[#111110] text-[#9A9993] hover:border-[#44443F] hover:text-[#F4F3EF]"
                  } ${FOCUS_RING}`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border ${
                      isSelected
                        ? "border-[#D97706]/40 bg-[#D97706]/10 text-[#D97706]"
                        : "border-[#2A2A27] bg-[#181816] text-[#9A9993]"
                    }`}
                  >
                    <PlatformIcon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-sm font-semibold text-[#F4F3EF]">
                      {platform.label}
                    </span>
                    <span className="block truncate font-mono text-[11px] text-[#9A9993]">
                      {platform.subtitle}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Tab panel */}
          <div
            role="tabpanel"
            id={`release-panel-${current.key}`}
            aria-labelledby={`release-tab-${current.key}`}
            className="mt-5 space-y-5 rounded-xl border border-[#2A2A27] bg-[#111110] p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D97706]/30 bg-[#D97706]/10 text-[#D97706]">
                  <CurrentIcon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#F4F3EF]">
                    {current.label}{" "}
                    <span className="font-mono text-xs font-normal text-[#9A9993]">
                      ({current.subtitle})
                    </span>
                  </h3>
                  <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#9A9993]">
                    {current.summary}
                  </p>
                </div>
              </div>
              <span className="rounded-md border border-[#2A2A27] bg-[#181816] px-2.5 py-1 font-mono text-[11px] text-[#9A9993]">
                {current.target}
              </span>
            </div>

            {/* Key specs */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {current.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-lg border border-[#2A2A27] bg-[#181816] px-3.5 py-3"
                >
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#9A9993]">
                    {spec.label}
                  </div>
                  <div className="mt-1 text-sm font-medium text-[#F4F3EF]">{spec.value}</div>
                </div>
              ))}
            </div>

            {/* Setup notes */}
            <ul className="space-y-2 text-sm text-[#9A9993]">
              {current.notes.map((note) => (
                <li key={note} className="flex items-start gap-2.5">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#22C55E]"
                    aria-hidden="true"
                  />
                  <span>{note}</span>
                </li>
              ))}
            </ul>

            {/* SHA-256 verification command block */}
            <div className="overflow-hidden rounded-lg border border-[#2A2A27] bg-[#181816]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2A2A27] px-3.5 py-2">
                <div className="flex items-center gap-2 font-mono text-[11px] text-[#9A9993]">
                  <Terminal className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
                  <span>SHA-256 verification</span>
                </div>
                <span className="rounded bg-[#D97706]/10 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#D97706]">
                  PENDING PUBLIC RELEASE
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 px-3.5 py-3">
                <code className="min-w-0 flex-1 overflow-x-auto font-mono text-xs text-[#F4F3EF]">
                  {current.command}
                </code>
                <button
                  type="button"
                  onClick={copyCommand}
                  aria-label="Copy SHA-256 verification command"
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#2A2A27] bg-[#111110] px-2.5 py-1.5 font-mono text-[11px] text-[#F4F3EF] transition-colors duration-150 hover:border-[#44443F] hover:bg-[#1F1F1C] ${FOCUS_RING}`}
                >
                  {copyState === "copied" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#22C55E]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#9A9993]" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-start gap-2 border-t border-[#2A2A27] bg-[#111110]/70 px-3.5 py-2.5 font-mono text-[11px] text-[#9A9993]">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A9993]" aria-hidden="true" />
                <span aria-live="polite">
                  {copyState === "error"
                    ? "Clipboard unavailable. Select and copy the verification command manually."
                    : "Checksums are published alongside signed release builds. No pre-built public binary or hash is shipped yet."}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Slint vs Webview Memory comparison strip */}
      <div className="rounded-xl border border-[#2A2A27] bg-[#181816] p-5 text-[#F4F3EF]">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
          <h3 className="font-display text-sm font-semibold text-[#F4F3EF]">
            Slint vs. Webview Memory Target
          </h3>
          <span className="font-mono text-[11px] text-[#9A9993]">
            Illustrative architectural target
          </span>
        </div>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="text-[#F4F3EF]">Native Slint UI</span>
              <span className="font-semibold text-[#22C55E]">~14 MB RAM</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#111110] border border-[#2A2A27]">
              <div className="h-full w-[8%] rounded-full bg-[#22C55E]" aria-hidden="true" />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="text-[#9A9993]">Typical Webview / Electron shell</span>
              <span className="text-[#9A9993]">~180–350 MB RAM</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#111110] border border-[#2A2A27]">
              <div className="h-full w-[92%] rounded-full bg-[#44443F]" aria-hidden="true" />
            </div>
          </div>
        </div>

        <p className="mt-3 font-mono text-[11px] text-[#9A9993]">
          Architectural target for lightweight home servers and Raspberry Pi hardware — not a
          published benchmark of a shipped release.
        </p>
      </div>
    </div>
  );
}
