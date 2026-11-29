"use client";

import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { useId } from "react";
import { cx } from "./cx";

const FIELD =
  "w-full rounded-md border border-ink-600 bg-ink-850 px-2.5 text-paper " +
  "placeholder:text-ink-400 transition-colors duration-150 ease-[var(--ease-quiet)] " +
  "hover:border-ink-500 focus:border-accent-line disabled:opacity-40 disabled:pointer-events-none";

/* ----------------------------------------------------------------- Field */

/**
 * Label + control + hint/error wrapper. Wiring the ids here is what keeps the
 * kit accessible by default instead of by remembering.
 */
export function Field({
  label,
  hint,
  error,
  htmlFor,
  className,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  htmlFor: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cx("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className="font-mono text-2xs font-semibold uppercase tracking-[0.16em] text-ink-300"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-msg`} role="alert" className="text-2xs text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${htmlFor}-msg`} className="text-2xs text-ink-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/* ----------------------------------------------------------------- Input */

export type InputProps = {
  label?: string;
  hint?: string;
  error?: string;
} & InputHTMLAttributes<HTMLInputElement>;

export function Input({ label, hint, error, className, id, ...rest }: InputProps) {
  const auto = useId();
  const fieldId = id ?? auto;
  const control = (
    <input
      id={fieldId}
      aria-invalid={error ? true : undefined}
      aria-describedby={hint || error ? `${fieldId}-msg` : undefined}
      className={cx(FIELD, "h-8 text-sm", error && "border-danger", className)}
      {...rest}
    />
  );
  if (!label) return control;
  return (
    <Field label={label} hint={hint} error={error} htmlFor={fieldId}>
      {control}
    </Field>
  );
}

/* -------------------------------------------------------------- Textarea */

export type TextareaProps = {
  label?: string;
  hint?: string;
  error?: string;
} & TextareaHTMLAttributes<HTMLTextAreaElement>;

export function Textarea({
  label,
  hint,
  error,
  className,
  id,
  rows = 4,
  ...rest
}: TextareaProps) {
  const auto = useId();
  const fieldId = id ?? auto;
  const control = (
    <textarea
      id={fieldId}
      rows={rows}
      aria-invalid={error ? true : undefined}
      aria-describedby={hint || error ? `${fieldId}-msg` : undefined}
      className={cx(FIELD, "resize-y py-2 text-sm", error && "border-danger", className)}
      {...rest}
    />
  );
  if (!label) return control;
  return (
    <Field label={label} hint={hint} error={error} htmlFor={fieldId}>
      {control}
    </Field>
  );
}

/* ---------------------------------------------------------------- Select */

export type SelectProps = {
  label?: string;
  hint?: string;
  options: Array<{ value: string; label: string }>;
} & SelectHTMLAttributes<HTMLSelectElement>;

export function Select({ label, hint, options, className, id, ...rest }: SelectProps) {
  const auto = useId();
  const fieldId = id ?? auto;
  const control = (
    <select
      id={fieldId}
      aria-describedby={hint ? `${fieldId}-msg` : undefined}
      className={cx(FIELD, "h-8 appearance-none text-sm", className)}
      {...rest}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value} className="bg-ink-850">
          {o.label}
        </option>
      ))}
    </select>
  );
  if (!label) return control;
  return (
    <Field label={label} hint={hint} htmlFor={fieldId}>
      {control}
    </Field>
  );
}

/* --------------------------------------------------------------- AskRow */

/**
 * Single-line question field with an inline submit. Enter submits, and the
 * button disables itself while busy or empty so callers do not have to.
 */
export function AskRow({
  value,
  onChange,
  onSubmit,
  placeholder = "Ask Dogy…",
  busy,
  submitLabel = "Send",
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  busy?: boolean;
  submitLabel?: string;
}) {
  return (
    <div className="flex items-center gap-1.5 rounded-md border border-ink-600 bg-ink-850 pr-1 focus-within:border-accent-line">
      <input
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && value.trim() && !busy) onSubmit();
        }}
        className="h-8 min-w-0 flex-1 bg-transparent px-2.5 text-sm text-paper placeholder:text-ink-400 focus:outline-none"
      />
      <button
        type="button"
        onClick={onSubmit}
        disabled={busy || !value.trim()}
        aria-label={submitLabel}
        className="grid size-6 shrink-0 place-items-center rounded-sm text-accent transition-colors hover:bg-accent-soft disabled:pointer-events-none disabled:text-ink-500"
      >
        <span aria-hidden>↗</span>
      </button>
    </div>
  );
}

/* --------------------------------------------------------------- Switch */

export function Switch({
  checked,
  onChange,
  label,
  hint,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  hint?: string;
  disabled?: boolean;
}) {
  return (
    <label
      className={cx(
        "flex items-start justify-between gap-3 py-1.5",
        disabled ? "opacity-40" : "cursor-pointer",
      )}
    >
      <span className="min-w-0">
        <span className="block text-sm text-paper">{label}</span>
        {hint && <span className="block text-2xs text-ink-400">{hint}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cx(
          "relative mt-0.5 h-4 w-7 shrink-0 rounded-full transition-colors duration-150 ease-[var(--ease-quiet)]",
          checked ? "bg-accent" : "bg-ink-600",
        )}
      >
        <span
          aria-hidden
          className={cx(
            "absolute top-0.5 size-3 rounded-full bg-paper transition-[left] duration-150 ease-[var(--ease-quiet)]",
            checked ? "left-3.5" : "left-0.5",
          )}
        />
      </button>
    </label>
  );
}

/* ------------------------------------------------------------- Checkbox */

export function Checkbox({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <label
      className={cx(
        "inline-flex items-center gap-2 text-sm text-paper",
        disabled ? "opacity-40" : "cursor-pointer",
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className={cx(
          "grid size-4 place-items-center rounded-sm border transition-colors duration-150",
          "peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent",
          checked ? "border-accent bg-accent text-accent-ink" : "border-ink-500 bg-ink-850",
        )}
      >
        {checked && <span className="text-[9px] leading-none">✓</span>}
      </span>
      {label}
    </label>
  );
}

/* --------------------------------------------------------------- Slider */

export function Slider({
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  label,
  format = (v: number) => String(v),
}: {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (next: number) => void;
  label: string;
  format?: (value: number) => string;
}) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <label
          htmlFor={id}
          className="font-mono text-2xs font-semibold uppercase tracking-[0.16em] text-ink-300"
        >
          {label}
        </label>
        <span className="font-mono text-xs tabular-nums text-paper">
          {format(value)}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1 w-full cursor-pointer appearance-none rounded-full outline-offset-4
          [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:appearance-none
          [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-paper
          [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rounded-full
          [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-paper"
        style={{
          background: `linear-gradient(90deg, var(--accent) ${pct}%, var(--color-ink-600) ${pct}%)`,
        }}
      />
    </div>
  );
}
