/**
 * Surfaces.
 *
 * The sharp half of the system: flat fills, 1px lines, exact spacing. Nothing
 * here blurs, glows or floats — that is the art layer's job (AGENTS.md §4.1).
 */
import type { ReactNode } from "react";
import { cx } from "./cx";

/* ----------------------------------------------------------------- Shell */

/**
 * Window-sized root. `accent` sets the temperature for everything inside via
 * `data-accent`, so no descendant ever branches on the mode itself.
 */
export function Shell({
  accent = "warm",
  className,
  children,
}: {
  accent?: "warm" | "cold";
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      data-accent={accent}
      className={cx(
        "relative flex min-h-0 flex-col overflow-hidden bg-ink-900 text-paper",
        className,
      )}
    >
      {children}
    </div>
  );
}

/* ----------------------------------------------------------------- Panel */

export function Panel({
  tone = "default",
  inset = true,
  className,
  children,
}: {
  tone?: "default" | "raised" | "accent";
  inset?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const tones = {
    default: "border-ink-600 bg-ink-850",
    raised: "border-ink-500 bg-ink-800",
    accent: "border-accent-line bg-accent-soft",
  } as const;
  return (
    <section
      className={cx("rounded-lg border", tones[tone], inset && "p-3", className)}
    >
      {children}
    </section>
  );
}

/**
 * Panel with a header row. The action slot sits on the baseline of the label
 * so a button and an eyebrow never look misaligned.
 */
export function PanelHeader({
  label,
  action,
  className,
}: {
  label: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("mb-2 flex items-center justify-between gap-2", className)}>
      <h3 className="font-mono text-2xs font-semibold uppercase tracking-[0.16em] text-ink-300">
        {label}
      </h3>
      {action}
    </div>
  );
}

/* ------------------------------------------------------------------ Card */

/** Selectable container. `selected` is the only place a card shows accent. */
export function Card({
  selected,
  onClick,
  className,
  children,
}: {
  selected?: boolean;
  onClick?: () => void;
  className?: string;
  children: ReactNode;
}) {
  const shared = cx(
    "w-full rounded-md border p-2.5 text-left transition-colors duration-150 ease-[var(--ease-quiet)]",
    selected
      ? "border-accent bg-accent-soft"
      : "border-ink-600 bg-ink-850 hover:border-ink-500",
    className,
  );
  if (!onClick) return <div className={shared}>{children}</div>;
  return (
    <button type="button" onClick={onClick} aria-pressed={selected} className={shared}>
      {children}
    </button>
  );
}

/* --------------------------------------------------------------- TitleBar */

/**
 * Frameless-window title bar. Buttons are square and exactly the bar's height,
 * so the corner never shows a sliver of background.
 */
export function TitleBar({
  title,
  mark,
  actions,
}: {
  title: string;
  mark?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="flex h-7 shrink-0 items-center justify-between border-b border-ink-600 bg-ink-850 pl-2">
      <div className="flex min-w-0 items-center gap-1.5">
        {mark}
        <span className="truncate text-xs font-medium lowercase tracking-[0.02em] text-ink-200">
          {title}
        </span>
      </div>
      <div className="flex shrink-0 items-center">{actions}</div>
    </header>
  );
}

/* --------------------------------------------------------------- Divider */

export function Divider({
  label,
  className,
}: {
  label?: string;
  className?: string;
}) {
  if (!label) {
    return <hr className={cx("border-0 border-t border-ink-600", className)} />;
  }
  return (
    <div className={cx("flex items-center gap-2", className)}>
      <hr className="flex-1 border-0 border-t border-ink-600" />
      <span className="font-mono text-2xs uppercase tracking-[0.16em] text-ink-400">
        {label}
      </span>
      <hr className="flex-1 border-0 border-t border-ink-600" />
    </div>
  );
}

/* ------------------------------------------------------------ BodyScroll */

/** The scrollable middle of a fixed-height window. */
export function BodyScroll({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cx(
        "min-h-0 flex-1 overflow-y-auto overscroll-contain p-3",
        "[scrollbar-color:var(--color-ink-600)_transparent] [scrollbar-width:thin]",
        className,
      )}
    >
      {children}
    </div>
  );
}

/* -------------------------------------------------------------- FooterBar */

export function FooterBar({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <footer
      className={cx(
        "flex shrink-0 items-center gap-2 border-t border-ink-600 bg-ink-850 px-3 py-2",
        className,
      )}
    >
      {children}
    </footer>
  );
}
