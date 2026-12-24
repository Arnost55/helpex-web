import type { ReactNode } from "react";

export const INPUT_CLASS =
  "h-9 w-full rounded-md border border-white/15 bg-black px-3 text-[13px] text-white placeholder:text-white/30 outline-none transition-colors duration-150 ease-out hover:border-white/25 focus:border-white/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export const TEXTAREA_CLASS =
  "w-full rounded-md border border-white/15 bg-black px-3 py-2 text-[13px] leading-relaxed text-white placeholder:text-white/30 outline-none transition-colors duration-150 ease-out hover:border-white/25 focus:border-white/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export const BTN_PRIMARY =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-white px-3 text-[13px] font-medium text-black transition-colors duration-150 ease-out hover:bg-white/85 disabled:cursor-not-allowed disabled:opacity-45";

export const BTN_SECONDARY =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-white/15 bg-transparent px-3 text-[13px] font-medium text-white/80 transition-colors duration-150 ease-out hover:border-white/30 hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-45";

export const BTN_GHOST =
  "inline-flex h-7 items-center justify-center gap-1 rounded-md px-2 text-[12px] font-medium text-white/55 transition-colors duration-150 ease-out hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-45";

export const TABLE_HEAD_CLASS =
  "whitespace-nowrap font-mono text-[10px] font-normal uppercase tracking-[0.08em] text-white/40";

export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-lg border border-white/10 bg-[#101010] ${className}`}>
      {children}
    </div>
  );
}

export function Badge({
  children,
  tone = "outline",
}: {
  children: ReactNode;
  tone?: "solid" | "outline" | "dim";
}) {
  const toneClass =
    tone === "solid"
      ? "border-white bg-white text-black"
      : tone === "dim"
        ? "border-white/10 bg-transparent text-white/40"
        : "border-white/25 bg-transparent text-white/80";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] leading-none uppercase tracking-[0.06em] ${toneClass}`}
    >
      {children}
    </span>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/40">
          {eyebrow}
        </p>
        <h1 className="mt-2 font-display text-2xl font-medium tracking-[-0.03em] text-white sm:text-[30px]">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 text-[13px] leading-relaxed text-white/50">
            {description}
          </p>
        ) : null}
      </div>
      {children ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{children}</div>
      ) : null}
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <p className="px-4 py-10 text-center text-[13px] text-white/35">{children}</p>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label
          htmlFor={htmlFor}
          className="font-mono text-[10px] uppercase tracking-[0.08em] text-white/50"
        >
          {label}
        </label>
        {hint ? <span className="text-[11px] text-white/30">{hint}</span> : null}
      </div>
      {children}
    </div>
  );
}

export function SparkBars({
  values,
  label,
}: {
  values: number[];
  label: string;
}) {
  const max = Math.max(1, ...values);
  const lastIndex = values.length - 1;

  return (
    <div role="img" aria-label={label} className="flex h-10 items-end gap-[3px]">
      {values.map((value, index) => {
        const height =
          value === 0
            ? "2px"
            : `${Math.max(8, Math.round((value / max) * 100))}%`;
        const fill =
          index === lastIndex
            ? value === 0
              ? "bg-white/15"
              : "bg-white"
            : value === 0
              ? "bg-white/10"
              : "bg-white/35";
        return (
          <div
            key={index}
            aria-hidden="true"
            className={`min-w-0 flex-1 rounded-sm ${fill}`}
            style={{ height }}
          />
        );
      })}
    </div>
  );
}

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export function formatShortDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return `${date.getUTCDate()} ${SHORT_MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

export function formatNumber(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
