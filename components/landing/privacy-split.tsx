import type { ReactNode } from "react";
import { Cloud, Monitor } from "lucide-react";
import { Reveal } from "@/components/landing/reveal";

const LOCAL_FEATURES: [string, string][] = [
  [
    "Local core.",
    "Conversation, memory, and automation modules run beside your existing gear — a mini PC, Raspberry Pi, or home server.",
  ],
  [
    "Direct integrations.",
    "Frigate NVR, ONVIF cameras, and Jablotron JA-100 are reached over your local network.",
  ],
  [
    "Local models.",
    "Ollama is one supported provider path when you want inference on your own hardware.",
  ],
  [
    "Guard gates.",
    "Permission decisions and the approval lifecycle run before anything changes state.",
  ],
];

const OPTIONAL_FEATURES: [string, string][] = [
  [
    "Cloud providers.",
    "Provider adapters include cloud options; a request leaves your network only when you configure one.",
  ],
  [
    "Connected tools.",
    "MCP tool discovery and lifecycle connect external capabilities when you enable them.",
  ],
  [
    "Approvals first.",
    "Writing state, running routines, or touching alarms needs an explicit approval — sensitive tiers stay blocked by default.",
  ],
];

function FeatureCard({
  title,
  badge,
  features,
  note,
  icon,
  local = false,
}: {
  title: string;
  badge: string;
  features: [string, string][];
  note?: string;
  icon: ReactNode;
  local?: boolean;
}) {
  return (
    <article className="flex h-full flex-col rounded-[16px] border border-[#2A2A27] bg-[#181816] p-6 transition-colors duration-200 hover:border-[#44443F] sm:p-8">
      <div className="flex flex-wrap items-center gap-3 border-b border-[#2A2A27] pb-5">
        <span
          className={[
            "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[#2A2A27] bg-[#111110]",
            local ? "text-[#D97706]" : "text-[#9A9993]",
          ].join(" ")}
        >
          {icon}
        </span>
        <h3 className="font-display text-[21px] leading-tight font-semibold tracking-tight text-[#F4F3EF] sm:text-[24px]">
          {title}
        </h3>
        <span
          className={[
            "ml-auto inline-flex items-center gap-1.5 rounded-[6px] border bg-[#111110] px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.06em] uppercase",
            local
              ? "border-[#22C55E]/40 text-[#22C55E]"
              : "border-[#2A2A27] text-[#9A9993]",
          ].join(" ")}
        >
          {badge}
        </span>
      </div>

      <ul className="mt-5 flex flex-col gap-4">
        {features.map(([lead, body]) => (
          <li key={lead} className="flex items-start gap-3">
            <span
              className={[
                "mt-[9px] h-[5px] w-[5px] shrink-0 rounded-full",
                local ? "bg-[#D97706]" : "bg-[#9A9993]",
              ].join(" ")}
              aria-hidden="true"
            />
            <p className="text-[14px] leading-relaxed text-[#9A9993]">
              <strong className="font-medium text-[#F4F3EF]">{lead}</strong> {body}
            </p>
          </li>
        ))}
      </ul>

      {note && (
        <p className="mt-6 border-t border-[#2A2A27] pt-4 text-[12px] leading-relaxed text-[#9A9993]">
          {note}
        </p>
      )}
    </article>
  );
}

export function PrivacySplit() {
  return (
    <section
      id="local-first"
      className="scroll-mt-20 border-t border-[#2A2A27] bg-[#111110] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <Reveal>
            <p className="font-mono text-[11px] tracking-wider text-[#9A9993] uppercase">
              02 / Local First
            </p>
          </Reveal>
          <Reveal delay={1}>
            <h2 className="mt-2 font-display text-[32px] leading-tight font-semibold tracking-tight text-[#F4F3EF] sm:text-[40px]">
              Local <span className="text-[#9A9993]">first.</span>
            </h2>
          </Reveal>
          <Reveal delay={2}>
            <p className="mt-4 text-[15px] leading-relaxed text-[#9A9993] sm:text-base">
              Core runs beside your gear on your own network.{" "}
              <strong className="font-medium text-[#F4F3EF]">
                Cloud features are optional.
              </strong>{" "}
              A request only leaves your network when you configure a cloud provider — and the gate
              still asks before anything changes state.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Reveal className="h-full">
            <FeatureCard
              local
              title="On your hardware"
              badge="Runs local"
              icon={<Monitor className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />}
              features={LOCAL_FEATURES}
            />
          </Reveal>
          <Reveal delay={1} className="h-full">
            <FeatureCard
              title="Only when you choose"
              badge="Opt-in"
              icon={<Cloud className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />}
              features={OPTIONAL_FEATURES}
              note="The website itself connects to nothing — every interactive view here is a local concept demo."
            />
          </Reveal>
        </div>

        <p className="mx-auto mt-8 max-w-2xl text-center text-[12px] leading-relaxed text-[#9A9993]">
          Private alpha. Audit and redaction logic exist in the codebase; the site does not claim
          tamper-proof logs or third-party certification.
        </p>
      </div>
    </section>
  );
}
