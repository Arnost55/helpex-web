"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { ExternalLink, Loader2, Mail, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { getInitials, type TeamMember } from "@/lib/team-data";
import { assetPath } from "@/lib/asset-path";
import {
  Badge,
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

interface TeamFormState {
  name: string;
  role: string;
  focus: string;
  quote: string;
  location: string;
  email: string;
  vcard: string;
  image: string;
}

const EMPTY_FORM: TeamFormState = {
  name: "",
  role: "",
  focus: "",
  quote: "",
  location: "",
  email: "",
  vcard: "",
  image: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_PATTERN = /^https?:\/\/\S+$/i;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const SMALL_SECONDARY = `${BTN_SECONDARY} !h-7 !px-2.5 !text-[12px]`;

export function TeamSection({
  onUnauthorized,
}: {
  onUnauthorized?: () => void;
}) {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [form, setForm] = useState<TeamFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [liveMessage, setLiveMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function fetchMembers(silent = false) {
    if (!silent) {
      setLoading(true);
      setLoadError("");
    }
    try {
      const response = await fetch(assetPath("/api/admin/team/"), {
        credentials: "same-origin",
        cache: "no-store",
      });
      if (response.status === 401) {
        onUnauthorized?.();
        return;
      }
      const data = (await response.json().catch(() => null)) as
        | { members?: TeamMember[]; error?: string }
        | null;
      if (!response.ok || !data?.members) {
        const message = data?.error?.trim() || "Could not load team profiles.";
        if (silent) {
          setActionError(message);
        } else {
          setLoadError(message);
        }
        return;
      }
      setMembers(data.members);
      setLoadError("");
    } catch {
      const message = "Network error while loading team profiles.";
      if (silent) {
        setActionError(message);
      } else {
        setLoadError(message);
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    void fetchMembers();
  }, []);

  function openNew() {
    setEditingId("new");
    setForm(EMPTY_FORM);
    setFormError("");
    setActionError("");
    setConfirmDeleteId(null);
  }

  function openEdit(member: TeamMember) {
    setEditingId(member.id);
    setForm({
      name: member.name,
      role: member.role,
      focus: member.focus,
      quote: member.quote,
      location: member.location,
      email: member.email,
      vcard: member.vcard,
      image: member.image,
    });
    setFormError("");
    setActionError("");
    setConfirmDeleteId(null);
  }

  async function saveMember() {
    const name = form.name.trim();
    const role = form.role.trim();
    if (!name || !role) {
      setFormError("Name and role are required.");
      return;
    }

    const quote = form.quote.trim();
    if (quote.length > 240) {
      setFormError("Quote must be 240 characters or fewer.");
      return;
    }

    const email = form.email.trim();
    if (email && !EMAIL_PATTERN.test(email)) {
      setFormError("Enter a valid email address.");
      return;
    }

    const vcard = form.vcard.trim();
    if (vcard && !URL_PATTERN.test(vcard)) {
      setFormError("vCard URL must start with http:// or https://.");
      return;
    }

    const payload = {
      name,
      role,
      focus: form.focus.trim(),
      quote,
      location: form.location.trim(),
      email,
      vcard,
      image: form.image,
    };

    setFormError("");
    setSaving(true);
    try {
      const isNew = editingId === "new";
      const response = await fetch(assetPath("/api/admin/team/"), {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(isNew ? payload : { id: editingId, ...payload }),
      });
      if (response.status === 401) {
        onUnauthorized?.();
        return;
      }
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; member?: TeamMember; error?: string }
        | null;
      if (!response.ok || (!data?.ok && !data?.member)) {
        setFormError(data?.error?.trim() || "Could not save the team profile.");
        return;
      }

      setEditingId(null);
      setFormError("");
      setLiveMessage(
        isNew
          ? `${name} added to the team profiles.`
          : `${name} saved. Changes are live on /team/.`,
      );
      await fetchMembers(true);
    } catch {
      setFormError("Network error while saving the team profile.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteMember(member: TeamMember) {
    setActionError("");
    setDeletingId(member.id);
    try {
      const response = await fetch(
        `${assetPath("/api/admin/team/")}?id=${encodeURIComponent(member.id)}`,
        {
          method: "DELETE",
          credentials: "same-origin",
        },
      );
      if (response.status === 401) {
        onUnauthorized?.();
        return;
      }
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;
      if (!response.ok || !data?.ok) {
        setActionError(data?.error?.trim() || "Could not remove the team profile.");
        return;
      }

      if (editingId === member.id) {
        setEditingId(null);
      }
      setConfirmDeleteId(null);
      setLiveMessage(`${member.name} removed from the team profiles.`);
      await fetchMembers(true);
    } catch {
      setActionError("Network error while removing the team profile.");
    } finally {
      setDeletingId(null);
    }
  }

  function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }
    if (!file.type.startsWith("image/")) {
      setFormError("Please choose an image file (PNG, JPG, WebP, or GIF).");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setFormError("Image must be 2 MB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((previous) => ({ ...previous, image: reader.result as string }));
        setFormError("");
      }
    };
    reader.onerror = () => {
      setFormError("Could not read that image. Try another file.");
    };
    reader.readAsDataURL(file);
  }

  return (
    <div>
      <p className="sr-only" role="status" aria-live="polite">
        {liveMessage}
      </p>

      <SectionHeader
        eyebrow="04 / Team"
        title="Team profiles"
        description="Add, edit, or remove the people shown on /team/. Changes are saved to SQLite and publish immediately."
      >
        <button
          type="button"
          onClick={openNew}
          disabled={loading}
          className={BTN_PRIMARY}
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          Add member
        </button>
      </SectionHeader>

      {actionError && (
        <p
          role="alert"
          className="mt-4 rounded-md border border-white/15 bg-white/[0.03] px-3 py-2 text-[12px] text-white/75"
        >
          {actionError}
        </p>
      )}

      {editingId !== null && (
        <Panel className="mt-5 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
            <h2 className="font-display text-lg font-medium tracking-[-0.02em] text-white">
              {editingId === "new" ? "New team member" : "Edit team member"}
            </h2>
            <Badge tone="outline">Live on /team/</Badge>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Name" htmlFor="team-name">
              <input
                id="team-name"
                value={form.name}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, name: event.target.value }))
                }
                placeholder="First Last"
                className={INPUT_CLASS}
              />
            </Field>

            <Field label="Role" htmlFor="team-role">
              <input
                id="team-role"
                value={form.role}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, role: event.target.value }))
                }
                placeholder="Founder & CEO"
                className={INPUT_CLASS}
              />
            </Field>
          </div>

          <div className="mt-4">
            <Field label="Focus" htmlFor="team-focus" hint="Optional">
              <textarea
                id="team-focus"
                rows={3}
                value={form.focus}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, focus: event.target.value }))
                }
                placeholder="What they work on at HelpeX."
                className={TEXTAREA_CLASS}
              />
            </Field>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Quote" htmlFor="team-quote" hint="Max 240 chars">
              <textarea
                id="team-quote"
                rows={2}
                maxLength={240}
                value={form.quote}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, quote: event.target.value }))
                }
                placeholder="A short line shown in the member quote block."
                className={TEXTAREA_CLASS}
              />
            </Field>

            <div className="space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-white/50">
                Profile photo
              </span>
              <div className="flex flex-wrap items-center gap-3">
                {form.image ? (
                  <img
                    src={form.image}
                    alt="Selected profile preview"
                    width={44}
                    height={44}
                    className="h-11 w-11 shrink-0 rounded-lg border border-white/15 object-cover"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-dashed border-white/20 bg-white/[0.03] font-mono text-[10px] text-white/30"
                  >
                    {form.name.trim() ? getInitials(form.name) : "IMG"}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={BTN_SECONDARY}
                  >
                    <Upload className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {form.image ? "Replace photo" : "Upload photo"}
                  </button>
                  {form.image ? (
                    <button
                      type="button"
                      onClick={() =>
                        setForm((previous) => ({ ...previous, image: "" }))
                      }
                      className={BTN_GHOST}
                    >
                      Remove
                    </button>
                  ) : null}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  tabIndex={-1}
                  aria-hidden="true"
                  onChange={handleImageUpload}
                />
              </div>
              <p className="text-[11px] leading-relaxed text-white/30">
                PNG, JPG, WebP or GIF · 2 MB max. Stored with the profile and
                shown on /team/.
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Field label="Based in" htmlFor="team-location" hint="Optional">
              <input
                id="team-location"
                value={form.location}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    location: event.target.value,
                  }))
                }
                placeholder="Slovakia"
                className={INPUT_CLASS}
              />
            </Field>

            <Field label="Email" htmlFor="team-email" hint="Optional">
              <input
                id="team-email"
                type="email"
                value={form.email}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, email: event.target.value }))
                }
                placeholder="name@helpex.dev"
                className={INPUT_CLASS}
              />
            </Field>

            <Field label="vCard URL" htmlFor="team-vcard" hint="http/https">
              <input
                id="team-vcard"
                type="url"
                value={form.vcard}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, vcard: event.target.value }))
                }
                placeholder="https://contacts.helpex.dev/..."
                className={INPUT_CLASS}
              />
            </Field>
          </div>

          {formError && (
            <p role="alert" className="mt-3 text-[12px] text-white/75">
              {formError}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <p className="text-[11px] text-white/35">
              Initials are generated from the name when no photo is uploaded.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setFormError("");
                }}
                disabled={saving}
                className={BTN_SECONDARY}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveMember}
                disabled={saving || !form.name.trim() || !form.role.trim()}
                className={BTN_PRIMARY}
              >
                {saving ? "Saving…" : "Save member"}
              </button>
            </div>
          </div>
        </Panel>
      )}

      {loading ? (
        <Panel className="mt-5 p-5">
          <p className="flex items-center gap-2 text-[13px] text-white/45">
            <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} aria-hidden="true" />
            Loading team profiles…
          </p>
        </Panel>
      ) : loadError ? (
        <Panel className="mt-5 p-5">
          <p role="alert" className="text-[13px] text-white/75">
            {loadError}
          </p>
        </Panel>
      ) : (
        <Panel className="mt-5 divide-y divide-white/10 overflow-hidden">
          {members.length === 0 ? (
            <EmptyState>No team profiles yet. Add the first person.</EmptyState>
          ) : (
            members.map((member) => (
              <div key={member.id} className="p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex min-w-0 flex-1 items-start gap-4">
                    {member.image ? (
                      <img
                        src={member.image}
                        alt=""
                        width={44}
                        height={44}
                        loading="lazy"
                        className="h-11 w-11 shrink-0 rounded-lg border border-white/15 object-cover"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.03] font-display text-sm font-medium text-white"
                      >
                        {getInitials(member.name)}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-lg font-medium tracking-[-0.02em] text-white">
                          {member.name}
                        </h2>
                        <Badge tone="outline">{member.role}</Badge>
                      </div>

                      {member.quote ? (
                        <blockquote className="mt-2 border-l border-white/25 pl-2.5 text-[12px] leading-relaxed text-white/70">
                          &ldquo;{member.quote}&rdquo;
                        </blockquote>
                      ) : null}

                      {member.focus ? (
                        <p className="mt-1.5 max-w-2xl text-[12px] leading-relaxed text-white/50">
                          {member.focus}
                        </p>
                      ) : null}

                      {(member.location || member.email || member.vcard) && (
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-white/35">
                          {member.location ? <span>{member.location}</span> : null}
                          {member.email ? (
                            <a
                              href={`mailto:${member.email}`}
                              className="inline-flex items-center gap-1 underline decoration-white/20 underline-offset-2 transition-colors duration-150 hover:text-white"
                            >
                              <Mail className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                              {member.email}
                            </a>
                          ) : null}
                          {member.vcard ? (
                            <a
                              href={member.vcard}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 underline decoration-white/20 underline-offset-2 transition-colors duration-150 hover:text-white"
                            >
                              <ExternalLink className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                              vCard
                            </a>
                          ) : null}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(member)}
                      aria-label={`Edit team member ${member.name}`}
                      className={BTN_GHOST}
                    >
                      <Pencil className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                      Edit
                    </button>

                    {confirmDeleteId === member.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => deleteMember(member)}
                          disabled={deletingId === member.id}
                          className="inline-flex h-7 items-center rounded-md border border-white/50 px-2.5 text-[12px] font-medium text-white transition-colors duration-150 hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingId === member.id ? "Removing…" : "Confirm"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          disabled={deletingId === member.id}
                          className={SMALL_SECONDARY}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(member.id)}
                        aria-label={`Delete team member ${member.name}`}
                        className={BTN_GHOST}
                      >
                        <Trash2 className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </Panel>
      )}
    </div>
  );
}
