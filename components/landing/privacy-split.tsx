import {
  Camera,
  Cloud,
  Cpu,
  HardDrive,
  Lock,
  Plug,
  Server,
} from "lucide-react";
import { ScrollReveal } from "@/components/scroll-reveal";

const LOCAL_ITEMS = [
  {
    icon: Server,
    title: "Core, memory, and automations",
    description: "Run on your own desktop, ARM board, or Linux host.",
  },
  {
    icon: Camera,
    title: "Cameras and alarm boundary",
    description:
      "Surveillance systems, IP cameras, and alarm panels stay on your LAN.",
  },
  {
    icon: Cpu,
    title: "Optional local model",
    description:
      "Local model providers are a supported path for on-device inference.",
  },
  {
    icon: HardDrive,
    title: "Local audit and event history",
    description: "Stored on your own host rather than a vendor dashboard.",
  },
] as const;

const OPTIONAL_ITEMS = [
  {
    icon: Cloud,
    title: "Cloud model providers",
    description:
      "Requests leave your network only if you explicitly configure a cloud provider.",
  },
  {
    icon: Plug,
    title: "Tool connectors",
    description:
      "External capabilities stay disconnected until you enable them.",
  },
  {
    icon: Lock,
    title: "Sensitive operations",
    description:
      "High-impact actions remain blocked until you explicitly approve them.",
  },
] as const;

export function PrivacySplit() {
  return (
    <section
      id="local-first"
      className="scroll-mt-20 bg-hx-bg py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <ScrollReveal className="max-w-2xl">
          <p className="font-mono text-xs text-hx-muted">Local-first</p>
          <h2 className="mt-3 font-display text-3xl leading-[1.1] font-medium tracking-[-0.03em] text-hx-ink sm:text-[40px]">
            What stays on your network
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-hx-ink-secondary">
            Conversation, memory, and automations run beside your own hardware.
            Cloud providers and connected tools stay off until you enable them.
          </p>
        </ScrollReveal>

        <div className="mt-14 grid gap-12 lg:grid-cols-2 lg:gap-20 lg:divide-x lg:divide-hx-border">
          {/* Left column: Runs on your hardware */}
          <ScrollReveal delay={1}>
            <h3 className="font-display text-xl font-medium tracking-[-0.015em] text-hx-ink">
              Runs on your hardware
            </h3>

            <ul className="mt-8 space-y-6">
              {LOCAL_ITEMS.map(({ icon: Icon, title, description }) => (
                <li
                  key={title}
                  className="group flex items-start gap-4 rounded-xl p-2 -mx-2 transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] hover:bg-hx-surface-subtle/60"
                >
                  <Icon
                    className="mt-0.5 h-5 w-5 shrink-0 text-hx-ink transition-transform duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:scale-105"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[15px] font-medium text-hx-ink">
                      {title}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-hx-ink-secondary">
                      {description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </ScrollReveal>

          {/* Right column: Only when you choose */}
          <ScrollReveal delay={2} className="lg:pl-20">
            <h3 className="font-display text-xl font-medium tracking-[-0.015em] text-hx-ink">
              Only when you choose
            </h3>

            <ul className="mt-8 space-y-6">
              {OPTIONAL_ITEMS.map(({ icon: Icon, title, description }) => (
                <li
                  key={title}
                  className="group flex items-start gap-4 rounded-xl p-2 -mx-2 transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] hover:bg-hx-surface-subtle/60"
                >
                  <Icon
                    className="mt-0.5 h-5 w-5 shrink-0 text-hx-ink-secondary transition-[color,transform] duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:scale-105 group-hover:text-hx-ink"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[15px] font-medium text-hx-ink">
                      {title}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-hx-ink-secondary">
                      {description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </ScrollReveal>
        </div>

        <p className="mt-14 border-t border-hx-border pt-6 text-xs leading-relaxed text-hx-muted">
          This website does not connect to your devices or call a model.
        </p>
      </div>
    </section>
  );
}
