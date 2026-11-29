"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "./cx";

export type ButtonVariant = "primary" | "outline" | "ghost" | "danger" | "retro";
export type ButtonSize = "sm" | "md" | "lg";

export type ButtonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Stretch to the container width — the default for a screen's main action. */
  block?: boolean;
  /** Renders a spinner and blocks interaction without collapsing the layout. */
  busy?: boolean;
  /** Trailing glyph, typically an arrow. Hidden from assistive tech. */
  glyph?: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>;

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-accent-ink font-semibold hover:bg-accent-bright active:translate-y-px",
  outline:
    "border border-ink-600 bg-transparent text-paper hover:border-accent-line hover:bg-accent-soft",
  ghost: "bg-transparent text-ink-300 hover:bg-ink-800 hover:text-paper",
  danger: "bg-danger text-ink-950 font-semibold hover:brightness-110",
  // The one deliberate retro control (references §2.5). One per view, maximum.
  retro: "art-bevel font-mono text-xs uppercase tracking-[0.1em] rounded-none",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "h-7 px-2.5 text-xs gap-1.5",
  md: "h-8 px-3 text-sm gap-2",
  lg: "h-10 px-4 text-md gap-2",
};

export function Button({
  variant = "primary",
  size = "md",
  block,
  busy,
  glyph,
  className,
  disabled,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={cx(
        "inline-flex items-center justify-center rounded-md transition-colors duration-150 ease-[var(--ease-quiet)]",
        "disabled:pointer-events-none disabled:opacity-40",
        VARIANTS[variant],
        SIZES[size],
        block && "w-full",
        className,
      )}
      {...rest}
    >
      {busy && <Spinner />}
      {children}
      {glyph && (
        <span aria-hidden className="opacity-70">
          {glyph}
        </span>
      )}
    </button>
  );
}

/* -------------------------------------------------------------- IconButton */

/**
 * A square control carrying only a glyph, so `label` is required — it becomes
 * the accessible name rather than an optional extra.
 */
export function IconButton({
  label,
  size = "md",
  variant = "ghost",
  className,
  children,
  ...rest
}: { label: string } & Omit<ButtonProps, "block" | "glyph" | "children"> & {
    children: ReactNode;
  }) {
  const box = { sm: "size-7", md: "size-8", lg: "size-10" } as const;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx(
        "inline-flex items-center justify-center rounded-md transition-colors duration-150 ease-[var(--ease-quiet)]",
        "disabled:pointer-events-none disabled:opacity-40",
        VARIANTS[variant],
        box[size],
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ---------------------------------------------------------------- Spinner */

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cx(
        "inline-block size-3 shrink-0 animate-spin rounded-full",
        "border border-current border-t-transparent opacity-70",
        className,
      )}
    />
  );
}

/* --------------------------------------------------------------- ButtonRow */

/** Actions in a row, wrapping on narrow windows rather than overflowing. */
export function ButtonRow({
  align = "end",
  className,
  children,
}: {
  align?: "start" | "end" | "between";
  className?: string;
  children: ReactNode;
}) {
  const aligns = {
    start: "justify-start",
    end: "justify-end",
    between: "justify-between",
  } as const;
  return (
    <div className={cx("flex flex-wrap items-center gap-2", aligns[align], className)}>
      {children}
    </div>
  );
}
