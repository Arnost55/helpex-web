"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleDashed,
  Clock,
  Cpu,
  Globe,
  Home,
  Lock,
  MoreHorizontal,
  Network,
  Plug,
  Plus,
  ShieldCheck,
  Terminal,
  User,
  XCircle,
} from "lucide-react";

type Decision = "pending" | "approved" | "rejected";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-[#D97706] focus-visible:outline-offset-2";

const NAV_ITEMS = [
  { label: "Workspace", icon: Home, active: true },
  { label: "Conversations", icon: CircleDashed, active: false },
  { label: "Tools", icon: Terminal, active: false },
  { label: "Activity", icon: Activity, active: false },
] as const;

export function WorkspaceDemo() {
  const [decision, setDecision] = useState<Decision>("pending");
  const [messages, setMessages] = useState<string[]>([]);
  const [value, setValue] = useState("");
  const [model, setModel] = useState("Core model");
  const statusRef = useRef<HTMLParagraphElement>(null);
  const approveRef = useRef<HTMLButtonElement>(null);
  const interacted = useRef(false);

  useEffect(() => {
    if (!interacted.current) return;
    if (decision === "pending") approveRef.current?.focus();
    else statusRef.current?.focus();
  }, [decision]);

  function decide(next: Decision) {
    interacted.current = true;
    setDecision(next);
  }

  function resetDecision() {
    interacted.current = true;
    setDecision("pending");
  }

  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next = value.trim();
    if (!next) return;
    setMessages((prev) => [...prev, next].slice(-3));
    setValue("");
  }

  return (
    <div
      role="region"
      className="overflow-hidden rounded-xl border border-[#2A2A27] bg-[#181816] text-[#F4F3EF]"
      aria-label="Interactive HelpeX concept demonstration"
    >
      {/* Top window bar */}
      <div className="flex items-center justify-between border-b border-[#2A2A27] bg-[#111110] px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#2A2A27]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#2A2A27]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#2A2A27]" />
        </div>
        <div className="flex items-center gap-2 font-mono text-xs text-[#9A9993]">
          <span className="h-2 w-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
          <span className="text-[#F4F3EF]">Personal workspace</span>
          <span className="text-[#44443F]">/</span>
          <span className="hidden sm:inline">New conversation</span>
        </div>
        <MoreHorizontal className="h-4 w-4 text-[#9A9993]" aria-hidden="true" />
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[190px_1fr_270px]">
        {/* Sidebar */}
        <aside aria-label="Workspace sections" className="hidden flex-col justify-between border-r border-[#2A2A27] bg-[#111110]/60 p-3 lg:flex">
          <div className="space-y-1">
            <div className="mb-3 px-2.5 py-1 font-mono text-xs font-semibold tracking-wider text-[#D97706]">
              //
            </div>
            {NAV_ITEMS.map(({ label, icon: NavIcon, active }) => (
              <div
                key={label}
                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors duration-150 ${
                  active
                    ? "bg-[#1F1F1C] text-[#F4F3EF] border border-[#2A2A27]"
                    : "text-[#9A9993] border border-transparent"
                }`}
              >
                <NavIcon
                  className={`h-3.5 w-3.5 shrink-0 ${active ? "text-[#D97706]" : "text-[#9A9993]"}`}
                  aria-hidden="true"
                />
                <span>{label}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-2 rounded-lg border border-[#2A2A27] bg-[#181816] px-2.5 py-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#D97706]/15 font-mono text-[11px] font-semibold text-[#D97706]">
              A
            </span>
            <span className="truncate text-xs text-[#9A9993]">Personal space</span>
            <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-[#22C55E]" aria-hidden="true" />
          </div>
        </aside>

        {/* Conversation pane */}
        <div className="flex flex-col justify-between gap-5 p-5">
          <div className="space-y-4">
            {/* Header + model selector */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#2A2A27] pb-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-[#9A9993]">
                  CONVERSATION <span className="text-[#44443F]">/ 01</span>
                </p>
                <h3 className="mt-1 font-display text-lg font-semibold tracking-tight text-[#F4F3EF]">
                  What should we take care of?
                </h3>
              </div>

              <div className="relative">
                <label className="sr-only" htmlFor="model-select">
                  Choose a concept model
                </label>
                <select
                  id="model-select"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className={`min-h-11 appearance-none rounded-lg border border-[#2A2A27] bg-[#111110] py-1.5 pl-3 pr-8 font-mono text-xs text-[#F4F3EF] transition-colors duration-150 hover:border-[#44443F] ${FOCUS_RING}`}
                >
                  <option value="Core model">Core model</option>
                  <option value="Local model">Local model</option>
                  <option value="Provider adapter">Provider adapter</option>
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9A9993]"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* Messages */}
            <div className="space-y-3" aria-live="polite">
              <div className="flex items-start gap-3">
                <div
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#2A2A27] bg-[#111110] font-mono text-[11px] font-semibold text-[#D97706]"
                  aria-hidden="true"
                >
                  //
                </div>
                <div className="min-w-0 flex-1 rounded-lg border border-[#2A2A27] bg-[#111110]/70 px-3.5 py-2.5">
                  <div className="flex items-center gap-2 font-mono text-[11px] text-[#9A9993]">
                    <span className="font-semibold text-[#F4F3EF]">HelpeX</span>
                    <span>just now</span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-[#F4F3EF]/90">
                    I can help plan the next step. Before anything reaches a connected tool, the
                    request is checked against its permissions.
                  </p>
                </div>
              </div>

              {messages.map((message, i) => (
                <div key={`${message}-${i}`} className="space-y-3">
                  <div className="flex items-start justify-end gap-3">
                    <div className="min-w-0 max-w-[85%] rounded-lg border border-[#D97706]/30 bg-[#D97706]/10 px-3.5 py-2.5">
                      <div className="flex items-center justify-end gap-2 font-mono text-[11px] text-[#9A9993]">
                        <span>just now</span>
                        <span className="font-semibold text-[#F4F3EF]">You</span>
                      </div>
                      <p className="mt-1 break-words text-sm leading-relaxed text-[#F4F3EF]">
                        {message}
                      </p>
                    </div>
                    <div
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#D97706]/20 font-mono text-[11px] font-semibold text-[#D97706]"
                      aria-hidden="true"
                    >
                      A
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#2A2A27] bg-[#111110] font-mono text-[11px] font-semibold text-[#D97706]"
                      aria-hidden="true"
                    >
                      //
                    </div>
                    <div className="min-w-0 flex-1 rounded-lg border border-[#2A2A27] bg-[#111110]/70 px-3.5 py-2.5">
                      <div className="flex items-center gap-2 font-mono text-[11px] text-[#9A9993]">
                        <span className="font-semibold text-[#F4F3EF]">HelpeX</span>
                        <span>concept response</span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-[#9A9993]">
                        This is a visual prototype. No model was called and no action was performed.
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Static activity trace */}
            <div className="rounded-lg border border-[#2A2A27] bg-[#111110] p-3.5">
              <div className="flex items-center justify-between gap-2 border-b border-[#2A2A27] pb-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-md border border-[#2A2A27] bg-[#181816] text-[#D97706]">
                    <Network className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-[#F4F3EF]">Agent activity</div>
                    <div className="font-mono text-[11px] text-[#9A9993]">
                      Concept trace · {model}
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#D97706]/40 bg-[#D97706]/10 px-2 py-0.5 font-mono text-[10px] font-medium tracking-wider text-[#D97706]">
                  <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                  WAITING
                </span>
              </div>
              <div className="mt-2.5 space-y-1.5 font-mono text-xs">
                <div className="flex items-center justify-between text-[#9A9993]">
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" aria-hidden="true" />
                    Request understood
                  </span>
                  <span className="text-[#22C55E]">complete</span>
                </div>
                <div className="flex items-center justify-between text-[#9A9993]">
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" aria-hidden="true" />
                    Permission check
                  </span>
                  <span className="text-[#D97706]">required</span>
                </div>
              </div>
            </div>
          </div>

          {/* Composer */}
          <div className="space-y-2">
            <form
              onSubmit={send}
              className="rounded-lg border border-[#2A2A27] bg-[#111110] p-2.5 transition-colors duration-150 focus-within:border-[#D97706]"
            >
              <label className="sr-only" htmlFor="demo-message">
                Message HelpeX in the concept demo
              </label>
              <textarea
                id="demo-message"
                rows={1}
                value={value}
                onChange={(e) => setValue(e.target.value.slice(0, 400))}
                maxLength={400}
                placeholder="Ask HelpeX to think through a task…"
                className="min-h-11 w-full resize-none bg-transparent px-1 py-1 text-sm text-[#F4F3EF] placeholder:text-[#9A9993] focus:outline-none"
              />
              <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#2A2A27] pt-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled
                    aria-label="Attachments are unavailable in this concept"
                    className="flex h-11 w-11 cursor-not-allowed items-center justify-center rounded-md border border-[#2A2A27] bg-[#181816] text-[#9A9993]/50"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="font-mono text-xs text-[#9A9993]">Concept only</span>
                </div>
                <button
                  type="submit"
                  aria-label="Send message to concept demo"
                  className={`flex h-11 w-11 items-center justify-center rounded-md bg-[#D97706] text-[#111110] transition-all duration-150 hover:bg-[#EA8A1A] motion-safe:hover:-translate-y-0.5 ${FOCUS_RING}`}
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </form>
            <p className="font-mono text-[11px] text-[#9A9993]">
              Concept demonstration · Messages stay in this page and are not sent to a model.
            </p>
          </div>
        </div>

        {/* Permission rail */}
        <aside aria-label="Permission gate" className="flex flex-col justify-between gap-4 border-t border-[#2A2A27] bg-[#111110]/60 p-4 lg:border-l lg:border-t-0">
          <div>
            <div className="flex items-center justify-between pb-3">
              <span className="font-mono text-[11px] font-medium uppercase tracking-widest text-[#9A9993]">
                Permission gate
              </span>
              <span className="rounded bg-[#1F1F1C] px-1.5 py-0.5 font-mono text-[10px] text-[#9A9993]">
                01
              </span>
            </div>

            <div className="rounded-xl border border-[#D97706]/40 bg-[#181816] p-4 transition-colors duration-200 hover:border-[#D97706]/70">
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D97706]/30 bg-[#D97706]/10 text-[#D97706]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="rounded-full border border-[#D97706]/40 bg-[#D97706]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#D97706]">
                  WRITE
                </span>
              </div>

              <div className="mt-3 font-mono text-[11px] uppercase tracking-wider text-[#D97706]">
                Approval requested
              </div>
              <h4 className="mt-1 font-display text-sm font-semibold text-[#F4F3EF]">
                Update a saved preference
              </h4>
              <p className="mt-1 font-mono text-xs text-[#9A9993]">Example action · WRITE</p>

              <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#2A2A27] bg-[#111110] px-2.5 py-2 font-mono text-xs text-[#F4F3EF]">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]" aria-hidden="true" />
                <span className="truncate">Personal settings</span>
                <ArrowRight className="ml-auto h-3 w-3 shrink-0 text-[#9A9993]" aria-hidden="true" />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={decision !== "pending"}
                  onClick={() => decide("rejected")}
                  className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-[#2A2A27] bg-[#111110] px-3 py-2 text-xs font-medium text-[#F4F3EF] transition-all duration-150 hover:border-[#C2410C] hover:bg-[#C2410C]/10 hover:text-[#F4F3EF] disabled:cursor-not-allowed disabled:opacity-45 motion-safe:hover:-translate-y-0.5 ${FOCUS_RING}`}
                >
                  <XCircle className="h-3.5 w-3.5 text-[#C2410C]" aria-hidden="true" />
                  Reject
                </button>
                <button
                  ref={approveRef}
                  type="button"
                  disabled={decision !== "pending"}
                  onClick={() => decide("approved")}
                  className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-[#D97706] px-3 py-2 text-xs font-semibold text-[#111110] transition-all duration-150 hover:bg-[#EA8A1A] disabled:cursor-not-allowed disabled:opacity-45 motion-safe:hover:-translate-y-0.5 ${FOCUS_RING}`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Approve
                </button>
              </div>

              <p
                ref={statusRef}
                tabIndex={-1}
                aria-live="polite"
                className={`mt-3 font-mono text-[11px] leading-snug ${
                  decision === "approved"
                    ? "text-[#22C55E]"
                    : decision === "rejected"
                      ? "text-[#E06A3B]"
                      : "text-[#9A9993]"
                }`}
              >
                {decision === "pending"
                  ? "Nothing will run until you choose."
                  : decision === "approved"
                    ? "Concept approved · no action executed."
                    : "Concept rejected · no action executed."}
              </p>

              {decision !== "pending" && (
                <button
                  type="button"
                  onClick={resetDecision}
                  className="mt-2 inline-flex min-h-10 items-center rounded-md px-1 font-mono text-[11px] text-[#9A9993] transition-colors duration-150 hover:text-[#F4F3EF]"
                >
                  Reset demo
                </button>
              )}
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-lg border border-[#2A2A27] bg-[#181816] px-3 py-2.5 font-mono text-[11px] text-[#9A9993]">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A9993]" aria-hidden="true" />
            <span>
              Interactive concept
              <br />
              No live tools connected
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}

const stages = [
  {
    name: "Intent",
    code: "01",
    detail:
      "A person describes what they need. HelpeX begins with the request, not silent background action.",
  },
  {
    name: "Context",
    code: "02",
    detail:
      "Relevant context is assembled to make the request understandable. The scope of that context depends on the connected setup.",
  },
  {
    name: "Planning",
    code: "03",
    detail:
      "The agent forms a proposed next step. A plan is still only a proposal; it does not grant tool authority.",
  },
  {
    name: "Permission",
    code: "04",
    detail:
      "A separate policy boundary checks the requested capability, origin, and scope. Some actions can require a person’s approval.",
  },
  {
    name: "Execution",
    code: "05",
    detail:
      "Only an authorized request proceeds through the relevant integration. The site demo never calls a real tool.",
  },
  {
    name: "Verification",
    code: "06",
    detail:
      "The outcome can be returned to the person and recorded. Exact verification and audit behavior varies by implementation.",
  },
] as const;

export function LifecycleDemo() {
  const [active, setActive] = useState(3);

  return (
    <div className="rounded-xl border border-[#2A2A27] bg-[#181816] p-5 text-[#F4F3EF] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-5">
        <span className="font-mono text-[11px] font-medium uppercase tracking-widest text-[#9A9993]">
          Permissioned agent lifecycle
        </span>
        <span className="rounded-full border border-[#2A2A27] bg-[#111110] px-2.5 py-0.5 font-mono text-[11px] text-[#9A9993]">
          Concept model
        </span>
      </div>

      {/* Scrollable horizontal tablist on mobile */}
      <div
        role="tablist"
        aria-label="Agent lifecycle stages"
        aria-orientation="horizontal"
        className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2"
      >
        {stages.map((stage, i) => {
          const isActive = active === i;
          const isPast = i < active;
          return (
            <button
              key={stage.name}
              type="button"
              role="tab"
              tabIndex={isActive ? 0 : -1}
              aria-selected={isActive}
              aria-controls="stage-detail"
              id={`stage-tab-${i}`}
              onClick={() => setActive(i)}
              onKeyDown={(event) => {
                let next = i;
                if (event.key === "ArrowRight") next = (i + 1) % stages.length;
                else if (event.key === "ArrowLeft") next = (i - 1 + stages.length) % stages.length;
                else if (event.key === "Home") next = 0;
                else if (event.key === "End") next = stages.length - 1;
                else return;
                event.preventDefault();
                setActive(next);
                document.getElementById(`stage-tab-${next}`)?.focus();
              }}
              className={`group flex min-w-[126px] shrink-0 flex-1 flex-col items-start gap-2 rounded-lg border p-3 text-left transition-all duration-150 motion-safe:hover:-translate-y-0.5 ${
                isActive
                  ? "border-[#D97706] bg-[#1F1F1C] text-[#F4F3EF]"
                  : isPast
                    ? "border-[#2A2A27] bg-[#111110] text-[#F4F3EF]/80 hover:border-[#44443F]"
                    : "border-[#2A2A27] bg-[#111110]/60 text-[#9A9993] hover:border-[#44443F] hover:text-[#F4F3EF]"
              } ${FOCUS_RING}`}
            >
              <div className="flex w-full items-center justify-between">
                <span
                  className={`font-mono text-[11px] font-semibold ${
                    isActive ? "text-[#D97706]" : isPast ? "text-[#22C55E]" : "text-[#9A9993]"
                  }`}
                >
                  {stage.code}
                </span>
                <span
                  className={`h-2 w-2 rounded-full transition-colors ${
                    isActive ? "bg-[#D97706]" : isPast ? "bg-[#22C55E]" : "bg-[#2A2A27]"
                  }`}
                  aria-hidden="true"
                />
              </div>
              <span className="font-display text-sm font-medium">{stage.name}</span>
            </button>
          );
        })}
      </div>

      {/* Stage detail panel */}
      <div
        id="stage-detail"
        role="tabpanel"
        aria-labelledby={`stage-tab-${active}`}
        className="mt-4 flex flex-col gap-5 rounded-xl border border-[#2A2A27] bg-[#111110] p-5 sm:flex-row sm:items-start sm:justify-between"
      >
        <div className="flex items-start gap-4">
          <div className="font-display text-3xl font-bold leading-none text-[#D97706]/80">
            {stages[active].code}
          </div>
          <div className="max-w-xl">
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#9A9993]">
              Current stage
            </p>
            <h3 className="mt-1 font-display text-xl font-semibold tracking-tight text-[#F4F3EF]">
              {stages[active].name}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#9A9993]">{stages[active].detail}</p>
          </div>
        </div>
        <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-[#2A2A27] bg-[#181816] px-3 py-1 font-mono text-[11px] text-[#F4F3EF]">
          <span
            className={`h-2 w-2 rounded-full ${active === 3 ? "bg-[#D97706]" : "bg-[#22C55E]"}`}
            aria-hidden="true"
          />
          {active === 3 ? "Human control point" : "Illustrative step"}
        </div>
      </div>

      <p className="mt-4 font-mono text-[11px] text-[#9A9993]">
        A conceptual lifecycle, not a live service trace or a guarantee that every deployment uses
        this exact sequence.
      </p>
    </div>
  );
}

const components = [
  {
    key: "person",
    label: "You",
    sub: "Intent + control",
    icon: User,
    description:
      "A person sets the goal and remains the decision-maker for consequential actions.",
  },
  {
    key: "core",
    label: "Agent core",
    sub: "Plan + coordinate",
    icon: Cpu,
    description:
      "The core handles conversation and proposes tool calls. It does not own unrestricted system authority.",
  },
  {
    key: "guard",
    label: "Permission layer",
    sub: "Evaluate + gate",
    icon: ShieldCheck,
    description:
      "A separate boundary evaluates action permissions and can require approval or deny a request.",
  },
  {
    key: "tools",
    label: "Connected tools",
    sub: "MCP + services",
    icon: Plug,
    description:
      "Integrations expose capabilities to the agent. Availability and scope depend on the user’s own setup.",
  },
  {
    key: "world",
    label: "Your environment",
    sub: "Local + cloud",
    icon: Globe,
    description:
      "Providers and infrastructure can vary. Local models are one supported direction, not a universal deployment guarantee.",
  },
] as const;

export function ArchitectureMap() {
  const [active, setActive] = useState<string>("guard");
  const selected = components.find((item) => item.key === active) ?? components[2];
  const SelectedIcon = selected.icon;

  return (
    <div className="rounded-xl border border-[#2A2A27] bg-[#181816] p-5 text-[#F4F3EF] sm:p-6">
      <div className="flex items-center justify-between gap-2 pb-5 font-mono text-[11px] uppercase tracking-widest text-[#9A9993]">
        <span>Illustrative system boundaries</span>
        <span>01 — 05</span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_1fr]">
        {/* Vertical tablist */}
        <div
          role="tablist"
          aria-label="Architecture components"
          aria-orientation="vertical"
          className="flex flex-col"
        >
          {components.map((item, i) => {
            const isActive = item.key === active;
            const ItemIcon = item.icon;
            return (
              <div key={item.key} className="flex flex-col">
                <button
                  type="button"
                  role="tab"
                  tabIndex={isActive ? 0 : -1}
                  id={`map-tab-${item.key}`}
                  aria-selected={isActive}
                  aria-controls="map-detail"
                  onClick={() => setActive(item.key)}
                  onKeyDown={(event) => {
                    let next = i;
                    if (event.key === "ArrowDown") next = (i + 1) % components.length;
                    else if (event.key === "ArrowUp")
                      next = (i - 1 + components.length) % components.length;
                    else if (event.key === "Home") next = 0;
                    else if (event.key === "End") next = components.length - 1;
                    else return;
                    event.preventDefault();
                    const key = components[next].key;
                    setActive(key);
                    document.getElementById(`map-tab-${key}`)?.focus();
                  }}
                  className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left transition-all duration-150 motion-safe:hover:-translate-y-0.5 ${
                    isActive
                      ? "border-[#D97706] bg-[#1F1F1C] text-[#F4F3EF]"
                      : "border-[#2A2A27] bg-[#111110] text-[#9A9993] hover:border-[#44443F] hover:text-[#F4F3EF]"
                  } ${FOCUS_RING}`}
                >
                  <span className="font-mono text-xs text-[#9A9993]">0{i + 1}</span>
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border ${
                      isActive
                        ? "border-[#D97706]/40 bg-[#D97706]/10 text-[#D97706]"
                        : "border-[#2A2A27] bg-[#181816] text-[#9A9993]"
                    }`}
                  >
                    <ItemIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-sm font-semibold text-[#F4F3EF]">
                      {item.label}
                    </span>
                    <span className="block font-mono text-[11px] text-[#9A9993]">{item.sub}</span>
                  </span>
                  <ChevronRight
                    className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
                      isActive ? "translate-x-0.5 text-[#D97706]" : "text-[#44443F]"
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {i < components.length - 1 && (
                  <div className="flex items-center gap-2 py-1 pl-7 font-mono text-[10px] text-[#9A9993]">
                    <span className="h-3 w-px bg-[#2A2A27]" aria-hidden="true" />
                    <span>policy / data boundary</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Detail panel */}
        <div
          id="map-detail"
          role="tabpanel"
          aria-labelledby={`map-tab-${active}`}
          className="flex flex-col justify-between rounded-xl border border-[#2A2A27] bg-[#111110] p-6"
        >
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#9A9993]">
              COMPONENT / {selected.key.toUpperCase()}
            </span>
            <div className="mt-5 flex h-11 w-11 items-center justify-center rounded-xl border border-[#D97706]/40 bg-[#D97706]/10 text-[#D97706]">
              <SelectedIcon className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-2xl font-semibold tracking-tight text-[#F4F3EF]">
              {selected.label}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#9A9993]">{selected.description}</p>
          </div>

          <div className="mt-6 flex items-center gap-2 border-t border-[#2A2A27] pt-4 font-mono text-xs text-[#9A9993]">
            <span className="h-2 w-2 rounded-full bg-[#D97706]" aria-hidden="true" />
            <span>Architecture concept</span>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#2A2A27] pt-4 font-mono text-[11px] text-[#9A9993]">
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
          Human-controlled boundary
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#9A9993]" aria-hidden="true" />
          Request / response flow
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#D97706]" aria-hidden="true" />
          Policy decision
        </span>
      </div>

      <p className="mt-3 font-mono text-[11px] text-[#9A9993]">
        Architecture view is illustrative. It describes intended separation of concerns, not a
        complete deployment map.
      </p>
    </div>
  );
}
