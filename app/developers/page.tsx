import type { Metadata } from "next";
import Link from "@/components/site-link";
import { ArrowRight } from "lucide-react";
import { AsideCard, PageIntro } from "@/components/site-shell";
import { DocLayout, DocSection } from "@/components/subpages/editorial";
import { CopyCodeBlock } from "@/components/subpages/code-block";

export const metadata: Metadata = {
  title: "Developers",
  description:
    "A modular agent architecture with MCP tool connectivity and permissioned execution, under active development.",
};

const DOC_NAV = [
  { href: "#overview", label: "Overview" },
  { href: "#permission-flow", label: "Permission flow" },
  { href: "#extension-rules", label: "Extension rules" },
  { href: "#schema", label: "Schema and tiers" },
  { href: "#alpha-status", label: "Alpha status" },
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
    phase: "Discover",
    title: "Describe the capability",
    body: "Expose a tool through an integration boundary with a clear schema and scope.",
  },
  {
    step: "02",
    phase: "Request",
    title: "Let the agent propose",
    body: "The agent can request a tool call as part of its plan; the request does not authorize itself.",
  },
  {
    step: "03",
    phase: "Authorize",
    title: "Evaluate the context",
    body: "Policy uses the request context to allow, ask, or deny before an action proceeds.",
  },
] as const;

const SCHEMA_TIERS = [
  {
    tier: "READ",
    policy: "Allowed",
    rule: "Allowed automatically",
    target: "Frigate NVR",
    op: "frigate.events.list",
    dotClass: "bg-hx-green",
    textClass: "text-hx-green",
  },
  {
    tier: "WRITE",
    policy: "Asks once",
    rule: "Single-use approval",
    target: "Living room HVAC",
    op: "hvac.set_target",
    dotClass: "bg-hx-amber",
    textClass: "text-hx-amber",
  },
  {
    tier: "EXECUTE",
    policy: "Asks every time",
    rule: "Fresh approval every run",
    target: "Backup routine",
    op: "infra.backup.run",
    dotClass: "bg-hx-amber",
    textClass: "text-hx-amber",
  },
  {
    tier: "SENSITIVE",
    policy: "Blocked",
    rule: "Blocked by default",
    target: "Jablotron JA-100",
    op: "jablotron.disarm",
    dotClass: "bg-hx-rust-bright",
    textClass: "text-hx-rust-bright",
  },
] as const;

export default function DevelopersPage() {
  return (
    <div className="bg-hx-bg font-sans text-hx-ink">
      <PageIntro
        index="04"
        eyebrow="Developers / Extensibility"
        title="Built to be extended."
        description="HelpeX is being developed as a modular platform. MCP provides a path for tool connectivity; a separate policy boundary governs what the agent may request."
        aside={
          <AsideCard label="Status">
            <p className="mt-3 flex items-center gap-2 text-sm text-hx-ink">
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-hx-green"
                aria-hidden="true"
              />
              Private alpha · No public SDK yet
            </p>
            <p className="mt-2 text-xs leading-relaxed text-hx-muted">
              The extension model is still being shaped, so nothing here is a
              stable API contract. Early feedback is welcome.
            </p>
          </AsideCard>
        }
      />

      <DocLayout items={DOC_NAV}>
        <DocSection
          id="overview"
          label="A modular foundation"
          title="Connect capability. Keep control."
        >
          <p className="max-w-2xl text-[15px] leading-relaxed text-hx-muted">
            The integration layer handles MCP lifecycle and tool calls. The
            authorization layer evaluates whether a request can proceed. They
            are separate responsibilities so adding a new tool never widens
            what the agent is allowed to execute on its own.
          </p>
          <Link
            href="/architecture/"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-hx-ink transition-colors duration-150 ease-out hover:text-hx-amber"
          >
            Review the architecture
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </DocSection>

        <DocSection
          id="permission-flow"
          label="Permission flow"
          title="Proposal, policy, then execution"
        >
          <p className="max-w-2xl text-[15px] leading-relaxed text-hx-muted">
            Tool execution is structured as a proposal evaluated against policy
            before any side effect happens. The snippet below is a conceptual
            example only.
          </p>
          <CopyCodeBlock
            title="permission-flow.ts"
            badge="Illustrative · no stable SDK"
            code={PERMISSION_FLOW_CODE}
          />
        </DocSection>

        <DocSection
          id="extension-rules"
          label="Extension principles"
          title="A tool is a capability, not a permission"
          intro="MCP makes tools discoverable. HelpeX keeps authorization a separate policy concern, so exposure never implies authority."
        >
          <ol>
            {EXTENSION_RULES.map((rule) => (
              <li
                key={rule.step}
                className="border-t border-hx-border py-6 sm:grid sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-6"
              >
                <div className="flex items-center gap-2 sm:flex-col sm:items-start sm:gap-1">
                  <span className="text-xs tabular-nums text-hx-muted">
                    {rule.step}
                  </span>
                  <span className="text-xs text-hx-muted">{rule.phase}</span>
                </div>
                <div className="mt-2 sm:mt-0">
                  <h3 className="text-[15px] font-medium leading-snug text-hx-ink">
                    {rule.title}
                  </h3>
                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-hx-muted">
                    {rule.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </DocSection>

        <DocSection
          id="schema"
          label="Schema and tiers"
          title="Authorization tiers at a glance"
          intro="Proposed operations map to the same four permission tiers shown in the interactive policy matrix."
        >
          <div
            role="region"
            aria-label="Authorization tiers"
            tabIndex={0}
            className="overflow-x-auto border-y border-hx-border"
          >
            <table className="w-full min-w-[660px] border-collapse text-left">
              <thead>
                <tr className="border-b border-hx-border">
                  <th
                    scope="col"
                    className="py-3 pr-4 text-xs font-medium text-hx-muted"
                  >
                    Tier
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-xs font-medium text-hx-muted"
                  >
                    Policy
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-xs font-medium text-hx-muted"
                  >
                    Rule
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-xs font-medium text-hx-muted"
                  >
                    Example target
                  </th>
                  <th
                    scope="col"
                    className="py-3 pl-4 text-xs font-medium text-hx-muted"
                  >
                    Illustrative op
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hx-border">
                {SCHEMA_TIERS.map((row) => (
                  <tr key={row.tier}>
                    <td className="py-4 pr-4 align-top whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-2 font-mono text-xs font-medium ${row.textClass}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${row.dotClass}`}
                          aria-hidden="true"
                        />
                        {row.tier}
                      </span>
                    </td>
                    <td className="px-4 py-4 align-top text-sm font-medium text-hx-ink">
                      {row.policy}
                    </td>
                    <td className="px-4 py-4 align-top text-sm leading-snug text-hx-muted">
                      {row.rule}
                    </td>
                    <td className="px-4 py-4 align-top text-sm text-hx-ink">
                      {row.target}
                    </td>
                    <td className="py-4 pl-4 align-top font-mono text-xs text-hx-muted">
                      {row.op}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs leading-relaxed text-hx-muted">
            Illustrative developer guidance. No public SDK, stable API contract,
            or integration catalog is being announced yet.
          </p>
        </DocSection>

        <DocSection
          id="alpha-status"
          label="Alpha status"
          title="Foundational work is underway"
        >
          <div className="rounded-xl border border-hx-border bg-hx-surface p-6 sm:p-8">
            <p className="flex items-center gap-2 text-xs text-hx-muted">
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-hx-green"
                aria-hidden="true"
              />
              Private alpha
            </p>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-hx-muted">
              No public SDK, stable API contract, or integration catalog is
              being announced yet. Developer feedback can help shape the
              interfaces and extension model before they are presented as
              stable.
            </p>
            <Link
              href="/contact/"
              className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-hx-amber px-5 py-2.5 text-sm font-medium text-hx-bg transition-colors duration-150 ease-out hover:bg-hx-amber-hover"
            >
              Contact HelpeX
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </DocSection>
      </DocLayout>
    </div>
  );
}
