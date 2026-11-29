/**
 * Typography.
 *
 * Three moves, repeated (references/ART_DIRECTION.md §2.4): tiny wide-tracked
 * uppercase labels, one italic serif word inside an otherwise neutral headline,
 * and mono for anything countable.
 */
import type { ElementType, ReactNode } from "react";
import { cx } from "./cx";

/* --------------------------------------------------------------- Display */

/**
 * Poster-scale headline. Tight tracking, heavy optical weight, short lines.
 * Pair with exactly one <AccentWord> — never two.
 */
export function Display({
  as: Tag = "h1",
  size = "lg",
  className,
  children,
}: {
  as?: ElementType;
  size?: "sm" | "md" | "lg";
  className?: string;
  children: ReactNode;
}) {
  const sizes = {
    sm: "text-2xl",
    md: "text-3xl",
    lg: "text-4xl",
  } as const;
  return (
    <Tag
      className={cx(
        sizes[size],
        "font-sans font-semibold tracking-[-0.02em] leading-[1.05] text-paper text-balance",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/**
 * The single italic serif word inside a neutral headline. One per headline —
 * a second one cancels the effect entirely.
 */
export function AccentWord({ children }: { children: ReactNode }) {
  return <span className="font-serif italic font-normal">{children}</span>;
}

/* --------------------------------------------------------------- Heading */

export function Heading({
  as: Tag = "h2",
  className,
  children,
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tag
      className={cx(
        "text-lg font-semibold tracking-[-0.01em] text-paper",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/* ------------------------------------------------------------------ Text */

export function Text({
  as: Tag = "p",
  tone = "default",
  size = "base",
  className,
  children,
}: {
  as?: ElementType;
  tone?: "default" | "muted" | "faint";
  size?: "sm" | "base" | "md";
  className?: string;
  children: ReactNode;
}) {
  const tones = {
    default: "text-paper",
    muted: "text-ink-300",
    faint: "text-ink-400",
  } as const;
  const sizes = { sm: "text-sm", base: "text-base", md: "text-md" } as const;
  return (
    <Tag className={cx(sizes[size], tones[tone], className)}>{children}</Tag>
  );
}

/* --------------------------------------------------------------- Eyebrow */

/**
 * The tiny wide-tracked uppercase label that does most of the "designed" work
 * on every reference board. Tracking is the point — do not tighten it.
 */
export function Eyebrow({
  tone = "muted",
  className,
  children,
}: {
  tone?: "muted" | "accent";
  className?: string;
  children: ReactNode;
}) {
  return (
    <p
      className={cx(
        "font-mono text-2xs font-semibold uppercase tracking-[0.16em]",
        tone === "accent" ? "text-accent-bright" : "text-ink-300",
        className,
      )}
    >
      {children}
    </p>
  );
}

/* ------------------------------------------------------------------ Mono */

/** Anything countable: ratings, timers, gold, ids, counts. Tabular figures. */
export function Mono({
  tone = "default",
  className,
  children,
}: {
  tone?: "default" | "muted" | "accent";
  className?: string;
  children: ReactNode;
}) {
  const tones = {
    default: "text-paper",
    muted: "text-ink-300",
    accent: "text-accent",
  } as const;
  return (
    <span className={cx("font-mono tabular-nums", tones[tone], className)}>
      {children}
    </span>
  );
}

/* ------------------------------------------------------------- FinePrint */

/** Legal notices, timestamps, footnotes. Quiet by construction. */
export function FinePrint({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <p className={cx("text-2xs leading-[1.5] text-ink-400", className)}>
      {children}
    </p>
  );
}
