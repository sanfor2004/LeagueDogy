/**
 * Data display: chips, stats, meters, ratings, rows, tiles.
 *
 * Slots over domain types (AGENTS.md §6) — a Stat takes a label and a value and
 * does not know what a champion is.
 */
import type { ReactNode } from "react";
import { cx } from "./cx";

/* ------------------------------------------------------------------ Chip */

export type ChipTone = "neutral" | "accent" | "success" | "warning" | "danger";

const CHIP_TONES: Record<ChipTone, string> = {
  neutral: "border-ink-600 bg-ink-800 text-ink-200",
  accent: "border-accent-line bg-accent-soft text-accent-bright",
  success: "border-success/40 bg-success/10 text-success",
  warning: "border-warning/40 bg-warning/10 text-warning",
  danger: "border-danger/40 bg-danger/10 text-danger",
};

export function Chip({
  tone = "neutral",
  className,
  children,
}: {
  tone?: ChipTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5",
        "font-mono text-2xs font-medium uppercase tracking-[0.1em]",
        CHIP_TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/* -------------------------------------------------------------- StatusDot */

export function StatusDot({
  state,
  label,
}: {
  state: "ready" | "loading" | "offline";
  label: string;
}) {
  const colors = {
    ready: "bg-success",
    loading: "bg-warning animate-pulse",
    offline: "bg-danger",
  } as const;
  return (
    // Never color alone — the label carries the meaning (AGENTS.md §4.3).
    <span className="inline-flex items-center gap-1.5 font-mono text-2xs text-ink-300">
      <span aria-hidden className={cx("size-1.5 shrink-0 rounded-full", colors[state])} />
      {label}
    </span>
  );
}

/* ------------------------------------------------------------------ Stat */

export function Stat({
  label,
  value,
  sub,
  align = "left",
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  align?: "left" | "right";
}) {
  return (
    <div className={cx("flex flex-col gap-0.5", align === "right" && "items-end")}>
      <span className="font-mono text-2xs font-semibold uppercase tracking-[0.16em] text-ink-400">
        {label}
      </span>
      <span className="font-mono text-lg leading-none tabular-nums text-paper">
        {value}
      </span>
      {sub && <span className="text-2xs text-ink-400">{sub}</span>}
    </div>
  );
}

export function StatGrid({
  cols = 3,
  className,
  children,
}: {
  cols?: 2 | 3 | 4;
  className?: string;
  children: ReactNode;
}) {
  const grid = { 2: "grid-cols-2", 3: "grid-cols-3", 4: "grid-cols-4" } as const;
  return <div className={cx("grid gap-3", grid[cols], className)}>{children}</div>;
}

/* ----------------------------------------------------------------- Meter */

export function Meter({
  value,
  max = 100,
  label,
  tone = "accent",
  className,
}: {
  value: number;
  max?: number;
  label?: string;
  tone?: "accent" | "success" | "warning" | "danger";
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const fills = {
    accent: "bg-accent",
    success: "bg-success",
    warning: "bg-warning",
    danger: "bg-danger",
  } as const;
  return (
    <div className={cx("flex flex-col gap-1", className)}>
      {label && (
        <div className="flex items-baseline justify-between">
          <span className="font-mono text-2xs uppercase tracking-[0.16em] text-ink-400">
            {label}
          </span>
          <span className="font-mono text-2xs tabular-nums text-ink-200">
            {Math.round(pct)}%
          </span>
        </div>
      )}
      <div
        role="meter"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label}
        className="h-1 overflow-hidden rounded-full bg-ink-700"
      >
        <div
          className={cx("h-full transition-[width] duration-300 ease-[var(--ease-quiet)]", fills[tone])}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Rating */

/** Maps a 0–5 rating onto the ramp. Clamped, so bad input degrades quietly. */
export function ratingColor(value: number): string {
  const v = Math.max(0, Math.min(5, value));
  const stops = [
    { at: 0, token: "var(--color-rate-0)" },
    { at: 1.25, token: "var(--color-rate-1)" },
    { at: 2.5, token: "var(--color-rate-2)" },
    { at: 3.75, token: "var(--color-rate-3)" },
    { at: 5, token: "var(--color-rate-4)" },
  ];
  let nearest = stops[0];
  for (const s of stops) {
    if (Math.abs(s.at - v) < Math.abs(nearest.at - v)) nearest = s;
  }
  return nearest.token;
}

/**
 * A rating badge. The number is always rendered — color is a second channel,
 * never the only one (AGENTS.md §4.3).
 */
export function Rating({ value, size = "md" }: { value: number; size?: "sm" | "md" }) {
  const v = Math.max(0, Math.min(5, value));
  const boxes = { sm: "h-4 min-w-6 text-2xs", md: "h-5 min-w-8 text-xs" } as const;
  return (
    <span
      className={cx(
        "inline-grid shrink-0 place-items-center rounded-sm px-1 font-mono font-semibold tabular-nums",
        boxes[size],
      )}
      style={{
        background: ratingColor(v),
        color: v >= 2.5 ? "var(--color-ink-950)" : "var(--color-paper)",
      }}
    >
      {v.toFixed(1)}
    </span>
  );
}

/* ------------------------------------------------------------------- Row */

/** One scannable line: leading slot, label, optional sub, trailing slot. */
export function Row({
  leading,
  label,
  sub,
  trailing,
  selected,
  onClick,
}: {
  leading?: ReactNode;
  label: ReactNode;
  sub?: ReactNode;
  trailing?: ReactNode;
  selected?: boolean;
  onClick?: () => void;
}) {
  const shared = cx(
    "flex w-full items-center gap-2 rounded-md border px-2 py-1.5 text-left transition-colors duration-150",
    selected
      ? "border-accent bg-accent-soft"
      : "border-transparent hover:border-ink-600 hover:bg-ink-850",
  );
  const body = (
    <>
      {leading && <span className="shrink-0">{leading}</span>}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm text-paper">{label}</span>
        {sub && <span className="block truncate text-2xs text-ink-400">{sub}</span>}
      </span>
      {trailing && <span className="shrink-0">{trailing}</span>}
    </>
  );
  if (!onClick) return <div className={shared}>{body}</div>;
  return (
    <button type="button" onClick={onClick} aria-pressed={selected} className={shared}>
      {body}
    </button>
  );
}

export function RowList({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-0.5">{children}</div>;
}

/* ------------------------------------------------------------------ Tile */

/** Square game-asset slot. Radius is fixed at 4px for every game icon. */
export function Tile({
  size = 32,
  src,
  alt = "",
  state = "default",
  children,
}: {
  size?: number;
  src?: string;
  alt?: string;
  state?: "default" | "owned" | "next" | "planned";
  children?: ReactNode;
}) {
  const states = {
    default: "border-ink-600 bg-ink-800",
    owned: "border-success/50 bg-success/10",
    next: "border-accent bg-accent-soft",
    planned: "border-dashed border-ink-500 bg-transparent",
  } as const;
  return (
    <span
      className={cx(
        "inline-grid shrink-0 place-items-center overflow-hidden rounded-sm border",
        states[state],
      )}
      style={{ width: size, height: size }}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} width={size} height={size} className="size-full object-cover" />
      ) : (
        children
      )}
    </span>
  );
}

export function TileRow({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-1.5">{children}</div>;
}

/* --------------------------------------------------------------- Skeleton */

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cx("animate-pulse rounded-sm bg-ink-800", className)}
    />
  );
}
