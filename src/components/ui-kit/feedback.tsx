"use client";

import type { ReactNode } from "react";
import { useCallback, useEffect, useRef } from "react";
import { cx } from "./cx";
import { Button, IconButton } from "./button";

/* ------------------------------------------------------------- EmptyState */

export function EmptyState({
  mark,
  title,
  body,
  action,
}: {
  mark?: ReactNode;
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
      {mark && <div className="mb-1 opacity-80">{mark}</div>}
      <p className="text-md font-semibold text-balance text-paper">{title}</p>
      {body && <p className="max-w-[28ch] text-sm text-balance text-ink-300">{body}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/* ----------------------------------------------------------------- Alert */

export function Alert({
  tone = "info",
  title,
  children,
  onDismiss,
}: {
  tone?: "info" | "success" | "warning" | "danger";
  title: string;
  children?: ReactNode;
  onDismiss?: () => void;
}) {
  const tones = {
    info: "border-ink-600 bg-ink-850",
    success: "border-success/40 bg-success/10",
    warning: "border-warning/40 bg-warning/10",
    danger: "border-danger/40 bg-danger/10",
  } as const;
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cx("flex items-start gap-2 rounded-md border p-2.5", tones[tone])}
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-paper">{title}</p>
        {children && <div className="mt-0.5 text-2xs text-ink-300">{children}</div>}
      </div>
      {onDismiss && (
        <IconButton label="Dismiss" size="sm" onClick={onDismiss}>
          <span aria-hidden className="text-xs">
            ✕
          </span>
        </IconButton>
      )}
    </div>
  );
}

/* --------------------------------------------------------------- Tooltip */

/**
 * CSS-only tooltip. It is supplementary by contract — the trigger must already
 * carry its own accessible name, so nothing is lost on touch or keyboard.
 */
export function Tooltip({
  label,
  side = "top",
  children,
}: {
  label: string;
  side?: "top" | "bottom";
  children: ReactNode;
}) {
  return (
    <span className="group/tip relative inline-flex">
      {children}
      <span
        role="tooltip"
        className={cx(
          "pointer-events-none absolute left-1/2 z-50 -translate-x-1/2 whitespace-nowrap",
          "rounded-sm border border-ink-600 bg-ink-800 px-1.5 py-1 text-2xs text-paper",
          "opacity-0 shadow-[var(--shadow-pop)] transition-opacity duration-150",
          "group-hover/tip:opacity-100 group-focus-within/tip:opacity-100",
          side === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5",
        )}
      >
        {label}
      </span>
    </span>
  );
}

/* ---------------------------------------------------------------- Dialog */

/**
 * Modal built on <dialog>, so focus trapping, the top layer and Escape come
 * from the platform rather than from a hand-rolled key handler.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  footer,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  footer?: ReactNode;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  const handleCancel = useCallback(
    (e: React.SyntheticEvent<HTMLDialogElement>) => {
      e.preventDefault();
      onClose();
    },
    [onClose],
  );

  return (
    <dialog
      ref={ref}
      onCancel={handleCancel}
      onClose={onClose}
      aria-labelledby="dialog-title"
      className={cx(
        "m-auto w-[min(22rem,calc(100vw-2rem))] rounded-lg border border-ink-600",
        "bg-ink-850 p-0 text-paper shadow-[var(--shadow-dialog)]",
        "backdrop:bg-ink-950/70",
      )}
    >
      <div className="flex items-start justify-between gap-2 border-b border-ink-600 p-3">
        <div className="min-w-0">
          <h2 id="dialog-title" className="text-md font-semibold text-paper">
            {title}
          </h2>
          {description && <p className="mt-0.5 text-2xs text-ink-300">{description}</p>}
        </div>
        <IconButton label="Close" size="sm" onClick={onClose}>
          <span aria-hidden className="text-xs">
            ✕
          </span>
        </IconButton>
      </div>
      {children && <div className="p-3">{children}</div>}
      {footer && (
        <div className="flex justify-end gap-2 border-t border-ink-600 p-3">{footer}</div>
      )}
    </dialog>
  );
}

/* ---------------------------------------------------------------- Toast */

/** Transient confirmation. Anchored to the window, not to the scroll area. */
export function Toast({
  tone = "info",
  message,
  action,
  onDismiss,
}: {
  tone?: "info" | "success" | "danger";
  message: string;
  action?: { label: string; onClick: () => void };
  onDismiss?: () => void;
}) {
  const tones = {
    info: "border-ink-500 bg-ink-800",
    success: "border-success/50 bg-ink-800",
    danger: "border-danger/50 bg-ink-800",
  } as const;
  return (
    <div
      role="status"
      className={cx(
        "flex items-center gap-2 rounded-md border px-2.5 py-2 shadow-[var(--shadow-pop)]",
        tones[tone],
      )}
    >
      <p className="min-w-0 flex-1 truncate text-sm text-paper">{message}</p>
      {action && (
        <Button variant="ghost" size="sm" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
      {onDismiss && (
        <IconButton label="Dismiss" size="sm" onClick={onDismiss}>
          <span aria-hidden className="text-xs">
            ✕
          </span>
        </IconButton>
      )}
    </div>
  );
}
