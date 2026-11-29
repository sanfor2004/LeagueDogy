"use client";

import type { ReactNode } from "react";
import { cx } from "./cx";

export type TabItem<T extends string = string> = {
  id: T;
  label: string;
  badge?: ReactNode;
};

/* ------------------------------------------------------------------ Tabs */

/**
 * Underline tabs. Implemented as a real tablist so arrow keys and screen
 * readers work without the caller wiring anything.
 */
export function Tabs<T extends string>({
  items,
  value,
  onChange,
  className,
}: {
  items: ReadonlyArray<TabItem<T>>;
  value: T;
  onChange: (id: T) => void;
  className?: string;
}) {
  const move = (dir: 1 | -1) => {
    const i = items.findIndex((t) => t.id === value);
    const next = items[(i + dir + items.length) % items.length];
    if (next) onChange(next.id);
  };

  return (
    <div
      role="tablist"
      className={cx("flex items-center gap-1 border-b border-ink-600", className)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          move(1);
        }
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          move(-1);
        }
      }}
    >
      {items.map((tab) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.id)}
            className={cx(
              "-mb-px flex items-center gap-1.5 border-b px-2 py-1.5",
              "font-mono text-2xs font-semibold uppercase tracking-[0.12em] transition-colors duration-150",
              active
                ? "border-accent text-paper"
                : "border-transparent text-ink-400 hover:text-ink-200",
            )}
          >
            {tab.label}
            {tab.badge}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------- Segmented */

/** Two-to-four mutually exclusive choices, for settings rather than screens. */
export function Segmented<T extends string>({
  items,
  value,
  onChange,
  label,
  className,
}: {
  items: ReadonlyArray<{ id: T; label: string }>;
  value: T;
  onChange: (id: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cx(
        "inline-flex rounded-md border border-ink-600 bg-ink-850 p-0.5",
        className,
      )}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(item.id)}
            className={cx(
              "rounded-sm px-2 py-1 font-mono text-2xs uppercase tracking-[0.1em] transition-colors duration-150",
              active
                ? "bg-accent text-accent-ink font-semibold"
                : "text-ink-300 hover:text-paper",
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------ ContextStrip */

/** The thin line under the title bar: where you are, and how long is left. */
export function ContextStrip({
  left,
  right,
}: {
  left: ReactNode;
  right?: ReactNode;
}) {
  return (
    <div className="flex h-6 shrink-0 items-center justify-between gap-2 border-b border-ink-600 px-3">
      <span className="min-w-0 truncate font-mono text-2xs uppercase tracking-[0.14em] text-ink-300">
        {left}
      </span>
      {right && (
        <span className="shrink-0 font-mono text-2xs tabular-nums text-ink-200">
          {right}
        </span>
      )}
    </div>
  );
}
