import type { Metadata } from "next";
import Link from "@/components/site-link";
import {
  Activity,
  ArrowRight,
  Network,
  Shield,
  Terminal,
} from "lucide-react";
import { PageIntro } from "@/components/site-shell";
import { Reveal } from "@/components/landing/reveal";
import { CopyCodeBlock } from "@/components/subpages/code-block";

export const metadata: Metadata = {
  title: "Developers",
  description:
    "A modular agent architecture with MCP tool connectivity and permissioned execution, under active development.",
};

const TOC_ITEMS = [
  { href: "#overview", label: "Overview" },
  { href: "#permission-flow", label: "Permission Flow" },
  { href: "#extension-rules", label: "Extension Rules" },
  { href: "#schema", label: "Schema & Tiers" },
  { href: "#alpha-status", label: "Alpha Status" },
] as const;

const PERMISSION_FLOW_CODE = `// Conceptual flow — not a public SDK
const request = await agent.propose({
  tool: "example.action",
  scope: "user-request",
});

const decision = await policy.evaluate(request);
if (decision === "ASK") {
  await approval.request(request);
}
// Actual APIs and contracts may differ.`;

const EXTENSION_RULES = [
  {
    step: "01",
    phase: "DISCOVER",
    icon: Network,
    title: "Describe the capability",
    body: "Expose a tool through an integration boundary with a clear schema and scope.",
  },
  {
    step: "02",
    phase: "REQUEST",
    icon: Activity,
    title: "Let the agent propose",
    body: "The agent can request a tool call as part of its plan; the request does not authorize itself.",
  },
  {
    step: "03",
    phase: "AUTHORIZE",
    icon: Shield,
    title: "Evaluate the context",
    body: "Policy uses the request context to allow, ask, or deny before an action proceeds.",
  },
] as const;

const SCHEMA_TIERS = [
  {
    tier: "READ",
    policy: "Passive",
    behavior: "Allowed automatically",
    target: "Frigate NVR",
    dotClass: "bg-[#22C55E]",
    badgeClass: "border-[#22C55E]/40 text-[#22C55E]",
    exampleOp: "frigate.events.list",
  },
  {
    tier: "WRITE",
    policy: "Asks once",
    behavior: "Single-use approval",
    target: "Living room HVAC",
    dotClass: "bg-[#D97706]",
    badgeClass: "border-[#D97706]/45 text-[#D97706]",
    exampleOp: "hvac.set_target",
  },
  {
    tier: "EXECUTE",
    policy: "Asks every time",
    behavior: "No standing grant",
    target: "Backup routine",
    dotClass: "bg-[#D97706]",
    badgeClass: "border-[#D97706]/45 text-[#D97706]",
    exampleOp: "infra.backup.run",
  },
  {
    tier: "SENSITIVE",
    policy: "Hard stop",
    behavior: "Never automatic",
    target: "Jablotron JA-100",
    dotClass: "bg-[#C2410C]",
    badgeClass: "border-[#C2410C]/50 text-[#E06A3B]",
    exampleOp: "jablotron.disarm",
  },
] as const;

export default function DevelopersPage() {
  return (
    <div className="bg-[#111110] text-[#F4F3EF]">
      <PageIntro
        index="04"
        eyebrow="DEVELOPERS / EXTENSIBILITY"
        title={
          <>
            Built to
            <br />{" "}
            <span>be extended.</span>
          </>
        }
        description="HelpeX is being developed as a modular platform. MCP provides a path for tool connectivity; a separate policy boundary governs what the agent may request."
      />

      <section className="border-t border-[#2A2A27] py-16 lg:py-24">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 sm:px-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-14">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <nav aria-label="On this page">
              <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#9A9993] uppercase">
                On this page
              </p>
              <ul className="mt-4 space-y-1 border-l border-[#2A2A27]">
                {TOC_ITEMS.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="flex min-h-11 w-full items-center border-l border-transparent py-2 pl-4 text-[13px] text-[#9A9993] transition-colors duration-150 hover:border-[#D97706] hover:text-[#F4F3EF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <div className="max-w-3xl space-y-16 lg:space-y-20">
            <Reveal>
              <section id="overview" className="scroll-mt-24 space-y-5">
                <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#D97706] uppercase">
                  A modular foundation
                </p>
                <h2 className="font-display text-3xl font-medium tracking-tight text-[#F4F3EF] sm:text-4xl">
                  Connect capability.{" "}
                  <span className="text-[#9A9993]">Keep control.</span>
                </h2>
                <p className="text-[15px] leading-relaxed text-[#9A9993]">
                  The integration layer handles MCP lifecycle and tool calls.
                  The authorization layer evaluates whether a request can
                  proceed. They are separate responsibilities so adding a new
                  tool never widens what the agent is allowed to execute on its
                  own.
                </p>
                <div className="pt-1">
                  <Link
                    href="/architecture/"
                    className="inline-flex min-h-11 items-center gap-2 text-[14px] font-medium text-[#F4F3EF] transition-colors duration-150 hover:text-[#D97706] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
                  >
                    Review the architecture
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </section>
            </Reveal>

            <Reveal delay={1}>
              <section id="permission-flow" className="scroll-mt-24 space-y-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Terminal
                    className="h-4 w-4 text-[#D97706]"
                    aria-hidden="true"
                  />
                  <h2 className="font-display text-2xl font-medium tracking-tight text-[#F4F3EF]">
                    Permission flow
                  </h2>
                </div>
                <p className="text-[15px] leading-relaxed text-[#9A9993]">
                  Tool execution is structured as a proposal evaluated against
                  policy before any side effect happens. The snippet below is a
                  conceptual example only.
                </p>
                <CopyCodeBlock
                  title="permission-flow.ts"
                  badge="ILLUSTRATIVE · NO STABLE SDK"
                  code={PERMISSION_FLOW_CODE}
                />
              </section>
            </Reveal>

            <Reveal delay={2}>
              <section id="extension-rules" className="scroll-mt-24 space-y-5">
                <div className="space-y-2">
                  <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#9A9993] uppercase">
                    Extension principles
                  </p>
                  <h2 className="font-display text-2xl font-medium tracking-tight text-[#F4F3EF]">
                    A tool is a capability, not a permission.
                  </h2>
                  <p className="text-[15px] leading-relaxed text-[#9A9993]">
                    MCP makes tools discoverable. HelpeX keeps authorization as
                    a separate policy concern.
                  </p>
                </div>

                <div className="overflow-hidden rounded-[12px] border border-[#2A2A27] bg-[#181816]">
                  {EXTENSION_RULES.map((rule, index) => {
                    const RuleIcon = rule.icon;
                    return (
                      <div
                        key={rule.step}
                        className={[
                          "grid grid-cols-1 gap-4 p-5 sm:grid-cols-[140px_minmax(0,1fr)] sm:items-start",
                          index > 0 ? "border-t border-[#2A2A27]" : "",
                        ].join(" ")}
                      >
                        <div className="flex items-center gap-2.5 font-mono text-[11px] tracking-wider text-[#9A9993]">
                          <span className="text-[#D97706]">{rule.step}</span>
                          <span>{rule.phase}</span>
                        </div>
                        <div className="flex items-start gap-3">
                          <RuleIcon
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#F4F3EF]"
                            aria-hidden="true"
                          />
                          <div>
                            <h3 className="text-[15px] font-medium text-[#F4F3EF]">
                              {rule.title}
                            </h3>
                            <p className="mt-1 text-[14px] leading-relaxed text-[#9A9993]">
                              {rule.body}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </Reveal>

            <Reveal delay={3}>
              <section id="schema" className="scroll-mt-24 space-y-5">
                <div className="space-y-2">
                  <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#9A9993] uppercase">
                    Schema &amp; tiers
                  </p>
                  <h2 className="font-display text-2xl font-medium tracking-tight text-[#F4F3EF]">
                    Authorization tiers at a glance.
                  </h2>
                  <p className="text-[15px] leading-relaxed text-[#9A9993]">
                    Proposed operations map to the same four permission tiers
                    shown in the interactive policy matrix.
                  </p>
                </div>

                <div
                  role="region"
                  aria-label="Authorization tiers"
                  tabIndex={0}
                  className="overflow-x-auto rounded-[12px] border border-[#2A2A27] bg-[#181816]"
                >
                  <table className="w-full min-w-[540px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-[#2A2A27] font-mono text-[11px] tracking-wider text-[#9A9993] uppercase">
                        <th className="px-4 py-3 font-medium">Tier</th>
                        <th className="px-4 py-3 font-medium">Policy</th>
                        <th className="px-4 py-3 font-medium">
                          Example target
                        </th>
                        <th className="px-4 py-3 font-medium">Illustrative op</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2A2A27] text-[14px]">
                      {SCHEMA_TIERS.map((row) => (
                        <tr
                          key={row.tier}
                          className="transition-colors duration-150 hover:bg-[#1F1F1C]"
                        >
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-[6px] border bg-[#111110] px-2.5 py-0.5 font-mono text-[11px] font-medium ${row.badgeClass}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${row.dotClass}`}
                                aria-hidden="true"
                              />
                              {row.tier}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="font-medium text-[#F4F3EF]">
                              {row.policy}
                            </span>
                            <span className="block font-mono text-[11px] text-[#9A9993]">
                              {row.behavior}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-[#F4F3EF]">
                            {row.target}
                          </td>
                          <td className="px-4 py-3.5 font-mono text-[12px] text-[#9A9993]">
                            {row.exampleOp}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p className="font-mono text-[11px] leading-relaxed text-[#9A9993]">
                  Illustrative developer guidance. No public SDK, stable API
                  contract, or integration catalog is being announced yet.
                </p>
              </section>
            </Reveal>

            <Reveal delay={4}>
              <section
                id="alpha-status"
                className="scroll-mt-24 rounded-[12px] border border-[#2A2A27] bg-[#181816] p-6 sm:p-8"
              >
                <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="max-w-lg space-y-3">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#2A2A27] bg-[#111110] px-3 py-1 font-mono text-[11px] text-[#9A9993]">
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[#22C55E]"
                        aria-hidden="true"
                      />
                      Private alpha
                    </span>
                    <h2 className="font-display text-2xl font-medium tracking-tight text-[#F4F3EF]">
                      Foundational work is underway.
                    </h2>
                    <p className="text-[14px] leading-relaxed text-[#9A9993]">
                      No public SDK, stable API contract, or integration catalog
                      is being announced yet. Developer feedback can help shape
                      the interfaces and extension model before they are
                      presented as stable.
                    </p>
                  </div>

                  <Link
                    href="/contact/"
                    className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-[8px] bg-[#D97706] px-5 py-2.5 text-[14px] font-medium text-[#111110] transition-colors duration-150 hover:bg-[#EA8A1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
                  >
                    Contact HelpeX
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </section>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
