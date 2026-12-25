import type { Metadata } from "next";
import Link from "@/components/site-link";
import { ArrowRight, ExternalLink, Mail } from "lucide-react";
import { AsideCard, PageIntro } from "@/components/site-shell";
import { DocLayout, DocSection } from "@/components/subpages/editorial";
import type { DocNavItem } from "@/components/subpages/doc-nav";
import { TEAM_MEMBERS, getInitials } from "@/lib/team-data";
import { listTeamMembers } from "@/lib/team-store";

export const metadata: Metadata = {
  title: "Team",
  description:
    "Meet the small HelpeX team building a permissioned home AI agent in private alpha.",
};

export const dynamic = "force-dynamic";

const NAV_ITEMS: readonly DocNavItem[] = [
  { href: "#team", label: "The team" },
  { href: "#how-we-work", label: "How we work" },
];

const PRINCIPLES = [
  {
    number: "01",
    title: "One explicit boundary",
    copy: "Reasoning proposes; Guard decides. The team keeps that separation visible in architecture, interface, and copy.",
  },
  {
    number: "02",
    title: "Small and direct",
    copy: "A small team keeps feedback loops short and conversations with early users direct.",
  },
  {
    number: "03",
    title: "Honest status",
    copy: "Private alpha is labeled as private alpha — no fake installers, accounts, or benchmarks.",
  },
] as const;

export default function TeamPage() {
  let members = TEAM_MEMBERS;
  try {
    members = listTeamMembers();
  } catch (error) {
    console.error(
      "[team] Could not load team members:",
      error instanceof Error ? error.message : "unknown error",
    );
  }

  const teamNote =
    members.length === 0
      ? "No profiles are listed yet; more will appear here as the team grows."
      : `${members.length} ${
          members.length === 1 ? "profile is" : "profiles are"
        } listed today; more will appear here as the team grows.`;

  return (
    <div className="bg-hx-bg text-hx-ink">
      <PageIntro
        index="06"
        eyebrow="Team / HelpeX"
        title="The people behind the boundary."
        description="HelpeX is an early-stage startup building a permissioned home AI agent. The team is small today — meet who is here now."
        aside={
          <AsideCard label="Team status">
            <p className="mt-3 font-display text-lg leading-snug font-medium text-hx-ink">
              Small team · Private alpha
            </p>
            <p className="mt-2 text-sm leading-relaxed text-hx-muted">
              {teamNote}
            </p>
          </AsideCard>
        }
      />

      <DocLayout items={NAV_ITEMS}>
        <DocSection
          id="team"
          label="The team"
          title="Who is building HelpeX"
          intro="HelpeX is an early-stage startup with a small team. Additional profiles will be listed here as people join."
        >
          {members.length === 0 ? (
            <div className="hx-panel rounded-2xl p-5 text-sm text-hx-muted sm:p-6">
              No team profiles are listed yet.
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {members.map((member) => (
              <li
                key={member.id}
                className="hx-panel hx-hover-lift flex flex-col rounded-2xl p-5 sm:p-6"
              >
                <div className="flex items-start gap-4">
                  {member.image ? (
                    <img
                      src={member.image}
                      alt={`Portrait of ${member.name}`}
                      width={64}
                      height={64}
                      loading="lazy"
                      className="h-16 w-16 shrink-0 rounded-2xl border border-hx-border object-cover"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-hx-border bg-hx-surface-subtle font-display text-lg font-medium text-hx-ink"
                    >
                      {getInitials(member.name)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-medium tracking-[-0.02em] text-hx-ink">
                      {member.name}
                    </h3>
                    <p className="mt-0.5 font-mono text-xs text-hx-amber">
                      {member.role}
                    </p>
                  </div>
                </div>

                {member.quote ? (
                  <blockquote className="mt-4 border-l-2 border-hx-amber pl-3 font-display text-[15px] leading-snug tracking-[-0.01em] text-hx-ink">
                    &ldquo;{member.quote}&rdquo;
                  </blockquote>
                ) : null}

                {member.focus ? (
                  <p className="mt-4 text-sm leading-relaxed text-hx-ink-secondary">
                    {member.focus}
                  </p>
                ) : null}

                {(member.location || member.email) && (
                  <dl className="mt-5 space-y-2 border-t border-hx-border pt-4 text-sm">
                    {member.location ? (
                      <div className="flex items-center justify-between gap-4">
                        <dt className="text-hx-muted">Based in</dt>
                        <dd className="text-hx-ink">{member.location}</dd>
                      </div>
                    ) : null}
                    {member.email ? (
                      <div className="flex items-center justify-between gap-4">
                        <dt className="text-hx-muted">Email</dt>
                        <dd className="min-w-0">
                          <a
                            href={`mailto:${member.email}`}
                            className="font-mono text-xs break-all text-hx-ink underline decoration-hx-border-strong underline-offset-4 transition-colors duration-150 ease-out hover:decoration-hx-amber"
                          >
                            {member.email}
                          </a>
                        </dd>
                      </div>
                    ) : null}
                  </dl>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  {member.vcard ? (
                    <a
                      href={member.vcard}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hx-btn-primary !min-h-10 !px-4 !text-sm"
                    >
                      Save vCard
                      <ExternalLink
                        className="h-3.5 w-3.5 shrink-0"
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                    </a>
                  ) : null}
                  <Link
                    href="/contact/"
                    className="hx-btn-secondary !min-h-10 !px-4 !text-sm"
                  >
                    Contact the team
                    <ArrowRight
                      className="h-3.5 w-3.5 shrink-0"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </li>
              ))}
            </ul>
          )}

          <p className="text-xs leading-relaxed text-hx-muted">
            Profiles are managed from the admin Team tab and published here
            immediately.
          </p>
        </DocSection>

        <DocSection
          id="how-we-work"
          label="How we work"
          title="Small team, explicit responsibilities"
        >
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {PRINCIPLES.map((principle) => (
              <li
                key={principle.number}
                className="hx-panel hx-hover-lift rounded-2xl p-5 sm:p-6"
              >
                <span className="font-mono text-xs tabular-nums text-hx-muted">
                  {principle.number}
                </span>
                <h3 className="mt-4 font-display text-[17px] leading-snug font-medium tracking-[-0.015em] text-hx-ink">
                  {principle.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-hx-ink-secondary">
                  {principle.copy}
                </p>
              </li>
            ))}
          </ul>

          <div className="rounded-3xl border border-white/[0.08] bg-[#141416] p-8 text-[#f4f3ef] sm:p-12">
            <p className="font-mono text-xs text-white/65">
              Early-stage startup · Private alpha
            </p>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-white/75">
              Building HelpeX in the open with early users. If you want to
              collaborate, ask about private alpha, or share a use case, get in
              touch directly.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/contact/"
                className="hx-btn-light group inline-flex h-11 items-center justify-center gap-2 px-5 text-sm font-medium active:scale-[0.98]"
              >
                <span>Contact HelpeX</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
              </Link>
              <a
                href="https://contacts.helpex.dev/"
                target="_blank"
                rel="noopener noreferrer"
                className="hx-btn-ghost-dark inline-flex h-11 items-center justify-center gap-2 px-5 text-sm font-medium active:scale-[0.98]"
              >
                <Mail
                  className="h-4 w-4 shrink-0"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <span>Contacts</span>
              </a>
            </div>
          </div>
        </DocSection>
      </DocLayout>
    </div>
  );
}
