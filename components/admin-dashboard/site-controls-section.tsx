"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  BTN_GHOST,
  BTN_PRIMARY,
  BTN_SECONDARY,
  EmptyState,
  Field,
  INPUT_CLASS,
  Panel,
  SectionHeader,
  TEXTAREA_CLASS,
} from "@/components/admin-dashboard/ui";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

interface SiteBanner {
  active: boolean;
  message: string;
  ctaLabel: string;
  ctaHref: string;
}

interface SiteSettingsResponse {
  banner: SiteBanner;
  faqs: FaqItem[];
}

interface FaqFormState {
  question: string;
  answer: string;
}

const EMPTY_FAQ: FaqFormState = { question: "", answer: "" };
const SMALL_SECONDARY = `${BTN_SECONDARY} !h-7 !px-2.5 !text-[12px]`;

export function SiteControlsSection() {
  const [banner, setBanner] = useState<SiteBanner>({ active: false, message: "", ctaLabel: "", ctaHref: "" });
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [faqForm, setFaqForm] = useState<FaqFormState>(EMPTY_FAQ);
  const [faqError, setFaqError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [liveMessage, setLiveMessage] = useState("");

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/site", { cache: "no-store" });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error ?? `Request failed (${response.status})`);
      }
      const data: SiteSettingsResponse = await response.json();
      setBanner(data.banner);
      setFaqs(data.faqs);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load site settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  function openNewFaq() {
    setEditingId("new");
    setFaqForm(EMPTY_FAQ);
    setFaqError("");
    setConfirmDeleteId(null);
  }

  function openEditFaq(faq: FaqItem) {
    setEditingId(faq.id);
    setFaqForm({ question: faq.question, answer: faq.answer });
    setFaqError("");
    setConfirmDeleteId(null);
  }

  function saveFaq() {
    const question = faqForm.question.trim();
    const answer = faqForm.answer.trim();
    if (!question || !answer) {
      setFaqError("Both question and answer are required.");
      return;
    }

    let updatedFaqs: FaqItem[];
    if (editingId === "new") {
      const newFaq: FaqItem = { id: `faq-${Date.now()}`, question, answer };
      updatedFaqs = [...faqs, newFaq];
      setLiveMessage("FAQ added.");
    } else if (editingId) {
      updatedFaqs = faqs.map((faq) =>
        faq.id === editingId ? { ...faq, question, answer } : faq,
      );
      setLiveMessage("FAQ saved.");
    } else {
      return;
    }

    // Optimistic update
    setFaqs(updatedFaqs);
    setEditingId(null);
    setFaqError("");

    // Persist
    fetch("/api/admin/site", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ faqs: updatedFaqs }),
    }).catch(() => {
      setLiveMessage("FAQ saved locally; failed to persist to server.");
    });
  }

  async function deleteFaq(faq: FaqItem) {
    const updatedFaqs = faqs.filter((entry) => entry.id !== faq.id);
    setFaqs(updatedFaqs);

    if (editingId === faq.id) {
      setEditingId(null);
    }
    setConfirmDeleteId(null);
    setLiveMessage("FAQ deleted.");

    // Persist
    try {
      const response = await fetch("/api/admin/site", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ faqs: updatedFaqs }),
      });
      if (!response.ok) {
        throw new Error("Failed to persist FAQ deletion.");
      }
    } catch {
      setLiveMessage("FAQ deleted locally; failed to persist to server.");
    }
  }

  async function toggleBanner() {
    const nextActive = !banner.active;
    const updatedBanner = { ...banner, active: nextActive };
    setBanner(updatedBanner);
    setLiveMessage(
      `Announcement banner ${nextActive ? "activated" : "turned off"}.`,
    );

    try {
      const response = await fetch("/api/admin/site", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ banner: updatedBanner }),
      });
      if (!response.ok) {
        throw new Error("Failed to persist banner state.");
      }
    } catch {
      setLiveMessage("Banner state updated locally; failed to persist to server.");
    }
  }

  async function updateBannerField(update: Partial<SiteBanner>) {
    const updated = { ...banner, ...update };
    setBanner(updated);

    try {
      const response = await fetch("/api/admin/site", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ banner: updated }),
      });
      if (!response.ok) {
        throw new Error("Failed to persist banner.");
      }
    } catch {
      setLiveMessage("Banner updated locally; failed to persist to server.");
    }
  }

  if (loading && faqs.length === 0 && !banner.message) {
    return (
      <div>
        <SectionHeader
          eyebrow="03 / Site controls"
          title="Banner & FAQs"
          description="Control the public announcement banner and landing-page FAQ list."
        />
        <Panel className="mt-5">
          <EmptyState>Loading site settings…</EmptyState>
        </Panel>
      </div>
    );
  }

  if (error && faqs.length === 0 && !banner.message) {
    return (
      <div>
        <SectionHeader
          eyebrow="03 / Site controls"
          title="Banner & FAQs"
          description="Control the public announcement banner and landing-page FAQ list."
        />
        <Panel className="mt-5">
          <div className="p-4 text-center">
            <p className="text-[13px] text-white/70">{error}</p>
            <button
              type="button"
              onClick={fetchSettings}
              className={`${BTN_SECONDARY} mt-3`}
            >
              Retry
            </button>
          </div>
        </Panel>
      </div>
    );
  }

  return (
    <div>
      <p className="sr-only" role="status" aria-live="polite">
        {liveMessage}
      </p>

      <SectionHeader
        eyebrow="03 / Site controls"
        title="Banner & FAQs"
        description="Control the public announcement banner and landing-page FAQ list."
      />

      <Panel className="mt-5 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <h2 className="font-display text-lg font-medium tracking-[-0.02em] text-white">
              Announcement banner
            </h2>
            <p className="mt-0.5 text-[12px] text-white/40">
              Shown at the top of every public page when active.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-white/50">
              {banner.active ? "Active" : "Off"}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={banner.active}
              aria-label="Announcement banner active"
              onClick={toggleBanner}
              className={`relative h-6 w-10 rounded-full border transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                banner.active
                  ? "border-white bg-white"
                  : "border-white/20 bg-black hover:border-white/35"
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute top-1 left-1 h-4 w-4 rounded-full transition-transform duration-150 ease-out ${
                  banner.active ? "translate-x-4 bg-black" : "bg-white/60"
                }`}
              />
            </button>
          </div>
        </div>

        <div className="mt-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-white/35">
            Site preview
          </p>
          <div
            className={`mt-2 flex flex-wrap items-center justify-between gap-3 rounded-md border px-4 py-2.5 text-[13px] ${
              banner.active
                ? "border-white/25 bg-white text-black"
                : "border-dashed border-white/15 bg-black text-white/35"
            }`}
          >
            {banner.active ? (
              <>
                <span>{banner.message || "(empty banner message)"}</span>
                {banner.ctaLabel ? (
                  <span className="shrink-0 font-medium underline underline-offset-4">
                    {banner.ctaLabel}
                  </span>
                ) : null}
              </>
            ) : (
              <span>Banner is off — nothing is rendered on the public site.</span>
            )}
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_200px_240px]">
          <Field label="Message" htmlFor="banner-message">
            <input
              id="banner-message"
              value={banner.message}
              onChange={(event) =>
                updateBannerField({ message: event.target.value })
              }
              placeholder="Meet HelpeX at CodeCon — booth 14."
              className={INPUT_CLASS}
            />
          </Field>

          <Field label="CTA label" htmlFor="banner-cta-label">
            <input
              id="banner-cta-label"
              value={banner.ctaLabel}
              onChange={(event) =>
                updateBannerField({ ctaLabel: event.target.value })
              }
              placeholder="Say hello"
              className={INPUT_CLASS}
            />
          </Field>

          <Field label="CTA link" htmlFor="banner-cta-href" hint="Path or URL">
            <input
              id="banner-cta-href"
              value={banner.ctaHref}
              onChange={(event) =>
                updateBannerField({ ctaHref: event.target.value })
              }
              placeholder="/contact/"
              className={INPUT_CLASS}
            />
          </Field>
        </div>

        <p className="mt-3 text-[11px] text-white/35">
          Banner starts inactive by default. Edits persist via the site API.
        </p>
      </Panel>

      <Panel className="mt-5 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3.5">
          <div>
            <h2 className="font-display text-lg font-medium tracking-[-0.02em] text-white">
              Landing FAQs
            </h2>
            <p className="mt-0.5 text-[12px] text-white/40">
              {faqs.length} {faqs.length === 1 ? "entry" : "entries"}
            </p>
          </div>
          <button type="button" onClick={openNewFaq} className={SMALL_SECONDARY}>
            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Add FAQ
          </button>
        </div>

        {editingId !== null && (
          <div className="border-b border-white/10 bg-black/40 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-[15px] font-medium text-white">
                {editingId === "new" ? "New FAQ" : "Edit FAQ"}
              </h3>
            </div>

            <div className="mt-3 space-y-4">
              <Field label="Question" htmlFor="faq-question">
                <input
                  id="faq-question"
                  value={faqForm.question}
                  onChange={(event) =>
                    setFaqForm((previous) => ({
                      ...previous,
                      question: event.target.value,
                    }))
                  }
                  placeholder="Is HelpeX cloud-dependent?"
                  className={INPUT_CLASS}
                />
              </Field>

              <Field label="Answer" htmlFor="faq-answer">
                <textarea
                  id="faq-answer"
                  rows={3}
                  value={faqForm.answer}
                  onChange={(event) =>
                    setFaqForm((previous) => ({
                      ...previous,
                      answer: event.target.value,
                    }))
                  }
                  placeholder="Keep the answer short and factual."
                  className={TEXTAREA_CLASS}
                />
              </Field>
            </div>

            {faqError && (
              <p role="alert" className="mt-3 text-[12px] text-white/75">
                {faqError}
              </p>
            )}

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setFaqError("");
                }}
                className={BTN_SECONDARY}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveFaq}
                disabled={!faqForm.question.trim() || !faqForm.answer.trim()}
                className={BTN_PRIMARY}
              >
                Save FAQ
              </button>
            </div>
          </div>
        )}

        {faqs.length === 0 ? (
          <EmptyState>No FAQs yet. Add the first question.</EmptyState>
        ) : (
          <ul className="divide-y divide-white/10">
            {faqs.map((faq, index) => (
              <li key={faq.id} className="p-4 sm:px-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-[10px] tabular-nums text-white/25">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="text-[13px] font-medium text-white">
                        {faq.question}
                      </h3>
                    </div>
                    <p className="mt-1.5 ml-7 max-w-3xl text-[12px] leading-relaxed text-white/45">
                      {faq.answer}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditFaq(faq)}
                      aria-label={`Edit FAQ: ${faq.question}`}
                      className={BTN_GHOST}
                    >
                      <Pencil className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                      Edit
                    </button>

                    {confirmDeleteId === faq.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => deleteFaq(faq)}
                          className="inline-flex h-7 items-center rounded-md border border-white/50 px-2.5 text-[12px] font-medium text-white transition-colors duration-150 hover:bg-white hover:text-black"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className={BTN_GHOST}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(faq.id)}
                        aria-label={`Delete FAQ: ${faq.question}`}
                        className={BTN_GHOST}
                      >
                        <Trash2 className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}