"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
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

type ReleaseChannel = "stable" | "beta";

interface ReleaseDownloads {
  windows?: string;
  macos?: string;
  linux?: string;
}

interface ReleaseEntry {
  id: string;
  version: string;
  channel: ReleaseChannel;
  published: boolean;
  releasedAt: string;
  downloads: ReleaseDownloads;
  changelog: string;
  createdAt: string;
}

interface ReleaseFormState {
  version: string;
  channel: ReleaseChannel;
  published: boolean;
  windows: string;
  macos: string;
  linux: string;
  changelog: string;
}

const EMPTY_FORM: ReleaseFormState = {
  version: "",
  channel: "beta",
  published: false,
  windows: "",
  macos: "",
  linux: "",
  changelog: "",
};

const SMALL_PRIMARY = `${BTN_PRIMARY} !h-7 !px-2.5 !text-[12px]`;
const SMALL_SECONDARY = `${BTN_SECONDARY} !h-7 !px-2.5 !text-[12px]`;

function MarkdownPreview({ markdown }: { markdown: string }) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const nodes: ReactNode[] = [];
  let bullets: string[] = [];

  const flushBullets = () => {
    if (bullets.length === 0) {
      return;
    }
    nodes.push(
      <ul key={`ul-${nodes.length}`} className="list-disc space-y-1 pl-4">
        {bullets.map((bullet, index) => (
          <li key={index}>{bullet}</li>
        ))}
      </ul>,
    );
    bullets = [];
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushBullets();
      return;
    }
    if (/^#{1,3}\s+/.test(line)) {
      flushBullets();
      nodes.push(
        <h4
          key={`h-${index}`}
          className="font-display text-sm font-medium tracking-[-0.01em] text-white"
        >
          {line.replace(/^#{1,3}\s+/, "")}
        </h4>,
      );
      return;
    }
    if (/^[-*]\s+/.test(line)) {
      bullets.push(line.replace(/^[-*]\s+/, ""));
      return;
    }
    flushBullets();
    nodes.push(
      <p key={`p-${index}`} className="leading-relaxed text-white/65">
        {line}
      </p>,
    );
  });
  flushBullets();

  if (nodes.length === 0) {
    return <p className="text-[12px] text-white/30">Nothing to preview.</p>;
  }
  return <div className="space-y-2 text-[12px] text-white/65">{nodes}</div>;
}

export function ReleasesSection() {
  const [releases, setReleases] = useState<ReleaseEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [form, setForm] = useState<ReleaseFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [liveMessage, setLiveMessage] = useState("");

  const fetchReleases = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/releases", { cache: "no-store" });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error ?? `Request failed (${response.status})`);
      }
      const data = await response.json();
      setReleases(data.releases);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load releases.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReleases();
  }, [fetchReleases]);

  function openNew() {
    setEditingId("new");
    setForm(EMPTY_FORM);
    setFormError("");
    setConfirmDeleteId(null);
  }

  function openEdit(release: ReleaseEntry) {
    setEditingId(release.id);
    setForm({
      version: release.version,
      channel: release.channel,
      published: release.published,
      windows: release.downloads.windows ?? "",
      macos: release.downloads.macos ?? "",
      linux: release.downloads.linux ?? "",
      changelog: release.changelog,
    });
    setFormError("");
    setConfirmDeleteId(null);
  }

  async function saveRelease() {
    const version = form.version.trim().replace(/^v/i, "");
    if (!version) {
      setFormError("Version is required.");
      return;
    }

    const downloads: ReleaseDownloads = {};
    if (form.windows.trim()) downloads.windows = form.windows.trim();
    if (form.macos.trim()) downloads.macos = form.macos.trim();
    if (form.linux.trim()) downloads.linux = form.linux.trim();

    const changelog = form.changelog.trim();
    const releasedAt = new Date().toISOString().slice(0, 10);

    try {
      if (editingId === "new") {
        const response = await fetch("/api/admin/releases", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ version, channel: form.channel, published: form.published, releasedAt, downloads, changelog }),
        });
        if (!response.ok) {
          const body = await response.json().catch(() => null);
          throw new Error(body?.error ?? "Create failed.");
        }
        const data = await response.json();
        setReleases((previous) => [data.release, ...previous]);
        setLiveMessage(`Release v${version} created as ${form.published ? "live" : "draft"}.`);
      } else if (editingId) {
        const response = await fetch("/api/admin/releases", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingId, version, channel: form.channel, published: form.published, downloads, changelog }),
        });
        if (!response.ok) {
          const body = await response.json().catch(() => null);
          throw new Error(body?.error ?? "Update failed.");
        }
        setReleases((previous) =>
          previous.map((release) =>
            release.id === editingId
              ? { ...release, version, channel: form.channel, published: form.published, downloads, changelog }
              : release,
          ),
        );
        setLiveMessage(`Release v${version} saved.`);
      }
      setEditingId(null);
      setFormError("");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Save failed.");
    }
  }

  async function togglePublished(release: ReleaseEntry) {
    const nextPublished = !release.published;
    try {
      const response = await fetch("/api/admin/releases", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: release.id, published: nextPublished }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error ?? "Toggle failed.");
      }
      setReleases((previous) =>
        previous.map((entry) =>
          entry.id === release.id ? { ...entry, published: nextPublished } : entry,
        ),
      );
      setLiveMessage(
        `Release v${release.version} moved to ${nextPublished ? "live" : "draft"}.`,
      );
    } catch (err) {
      setLiveMessage(`Error: ${err instanceof Error ? err.message : "Toggle failed."}`);
    }
  }

  async function deleteRelease(release: ReleaseEntry) {
    try {
      const response = await fetch(`/api/admin/releases?id=${encodeURIComponent(release.id)}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error ?? "Delete failed.");
      }
      setReleases((previous) =>
        previous.filter((entry) => entry.id !== release.id),
      );
      if (editingId === release.id) {
        setEditingId(null);
      }
      setConfirmDeleteId(null);
      setLiveMessage(`Release v${release.version} deleted.`);
    } catch (err) {
      setLiveMessage(`Error: ${err instanceof Error ? err.message : "Delete failed."}`);
    }
  }

  const renderLoading = () => (
    <div>
      <SectionHeader
        eyebrow="02 / Releases & changelog"
        title="Release entries"
        description="Create, edit, and publish builds without redeploying."
      />
      <Panel className="mt-5">
        <EmptyState>Loading releases…</EmptyState>
      </Panel>
    </div>
  );

  const renderError = () => (
    <div>
      <SectionHeader
        eyebrow="02 / Releases & changelog"
        title="Release entries"
        description="Create, edit, and publish builds without redeploying."
      />
      <Panel className="mt-5">
        <div className="p-4 text-center">
          <p className="text-[13px] text-white/70">{error}</p>
          <button
            type="button"
            onClick={fetchReleases}
            className={`${BTN_SECONDARY} mt-3`}
          >
            Retry
          </button>
        </div>
      </Panel>
    </div>
  );

  if (loading && releases.length === 0) return renderLoading();
  if (error && releases.length === 0) return renderError();

  return (
    <div>
      <p className="sr-only" role="status" aria-live="polite">
        {liveMessage}
      </p>

      <SectionHeader
        eyebrow="02 / Releases & changelog"
        title="Release entries"
        description="Create, edit, and publish builds without redeploying. New entries save as drafts (beta by default) until you mark them live."
      >
        <button type="button" onClick={openNew} className={BTN_PRIMARY}>
          <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          New release
        </button>
      </SectionHeader>

      {editingId !== null && (
        <Panel className="mt-5 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
            <h2 className="font-display text-lg font-medium tracking-[-0.02em] text-white">
              {editingId === "new" ? "New release" : "Edit release"}
            </h2>
            <Badge tone={form.published ? "outline" : "dim"}>
              {form.published ? "Live on site" : "Draft"}
            </Badge>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Version" htmlFor="release-version">
              <input
                id="release-version"
                value={form.version}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, version: event.target.value }))
                }
                placeholder="0.4.3"
                className={INPUT_CLASS}
              />
            </Field>

            <Field label="Channel" htmlFor="release-channel">
              <select
                id="release-channel"
                value={form.channel}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    channel: event.target.value as ReleaseChannel,
                  }))
                }
                className={INPUT_CLASS}
              >
                <option value="beta">beta</option>
                <option value="stable">stable</option>
              </select>
            </Field>

            <div className="space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-white/50">
                Visibility
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={form.published}
                aria-label="Publish release live"
                onClick={() =>
                  setForm((previous) => ({
                    ...previous,
                    published: !previous.published,
                  }))
                }
                className={`inline-flex h-9 w-full items-center justify-between rounded-md border px-3 text-[12px] font-medium transition-colors duration-150 ease-out ${
                  form.published
                    ? "border-white bg-white text-black"
                    : "border-white/15 bg-black text-white/60 hover:border-white/30"
                }`}
              >
                <span>{form.published ? "Live" : "Draft"}</span>
                <span
                  className={`relative h-4 w-7 rounded-full transition-colors duration-150 ${
                    form.published ? "bg-black" : "bg-white/20"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-3 w-3 rounded-full transition-transform duration-150 ${
                      form.published
                        ? "left-auto right-0.5 bg-white"
                        : "left-0.5 bg-white/70"
                    }`}
                  />
                </span>
              </button>
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Field label="Windows URL" htmlFor="release-windows">
              <input
                id="release-windows"
                value={form.windows}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, windows: event.target.value }))
                }
                placeholder="https://downloads.helpex.dev/..."
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="macOS URL" htmlFor="release-macos">
              <input
                id="release-macos"
                value={form.macos}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, macos: event.target.value }))
                }
                placeholder="https://downloads.helpex.dev/..."
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Linux URL" htmlFor="release-linux">
              <input
                id="release-linux"
                value={form.linux}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, linux: event.target.value }))
                }
                placeholder="https://downloads.helpex.dev/..."
                className={INPUT_CLASS}
              />
            </Field>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Field label="Changelog" htmlFor="release-changelog" hint="Markdown">
              <textarea
                id="release-changelog"
                rows={7}
                value={form.changelog}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    changelog: event.target.value,
                  }))
                }
                placeholder={"# 0.4.3\n\n- Item one\n- Item two"}
                className={TEXTAREA_CLASS}
              />
            </Field>

            <div className="space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-white/50">
                Preview
              </span>
              <div className="min-h-[164px] rounded-md border border-white/10 bg-black p-3">
                <MarkdownPreview markdown={form.changelog} />
              </div>
            </div>
          </div>

          {formError && (
            <p role="alert" className="mt-3 text-[12px] text-white/75">
              {formError}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <p className="text-[11px] text-white/35">
              Changes are persisted via the releases API.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setFormError("");
                }}
                className={BTN_SECONDARY}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveRelease}
                disabled={!form.version.trim()}
                className={BTN_PRIMARY}
              >
                Save release
              </button>
            </div>
          </div>
        </Panel>
      )}

      <Panel className="mt-5 divide-y divide-white/10 overflow-hidden">
        {releases.length === 0 ? (
          <EmptyState>No releases yet. Create the first draft.</EmptyState>
        ) : (
          releases.map((release) => {
            const downloadLinks = [
              { label: "Windows", href: release.downloads.windows },
              { label: "macOS", href: release.downloads.macos },
              { label: "Linux", href: release.downloads.linux },
            ].filter((item) => item.href);

            return (
              <div key={release.id} className="p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-medium tracking-[-0.02em] text-white">
                        v{release.version}
                      </h2>
                      <Badge tone={release.channel === "stable" ? "solid" : "outline"}>
                        {release.channel}
                      </Badge>
                      <Badge tone={release.published ? "outline" : "dim"}>
                        {release.published ? "Live" : "Draft"}
                      </Badge>
                      <span className="font-mono text-[11px] text-white/35">
                        {release.releasedAt}
                      </span>
                    </div>

                    {downloadLinks.length > 0 ? (
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                        {downloadLinks.map((link) => (
                          <a
                            key={link.label}
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-[11px] text-white/55 underline decoration-white/20 underline-offset-2 transition-colors duration-150 hover:text-white"
                          >
                            {link.label}
                            <ExternalLink
                              className="h-3 w-3"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                          </a>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 font-mono text-[11px] text-white/25">
                        No download links yet
                      </p>
                    )}

                    <p className="mt-2 line-clamp-2 max-w-2xl text-[12px] leading-relaxed whitespace-pre-line text-white/40">
                      {release.changelog || "No changelog yet."}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => togglePublished(release)}
                      className={release.published ? SMALL_SECONDARY : SMALL_PRIMARY}
                    >
                      {release.published ? "Move to draft" : "Go live"}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(release)}
                      aria-label={`Edit release ${release.version}`}
                      className={BTN_GHOST}
                    >
                      <Pencil className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                      Edit
                    </button>

                    {confirmDeleteId === release.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => deleteRelease(release)}
                          className="inline-flex h-7 items-center rounded-md border border-white/50 px-2.5 text-[12px] font-medium text-white transition-colors duration-150 hover:bg-white hover:text-black"
                        >
                          Confirm delete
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
                        onClick={() => setConfirmDeleteId(release.id)}
                        aria-label={`Delete release ${release.version}`}
                        className={BTN_GHOST}
                      >
                        <Trash2 className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </Panel>
    </div>
  );
}