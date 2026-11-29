/**
 * Art layer.
 *
 * Soft, atmospheric, heavily textured — the counterweight to a sharp, quiet UI
 * (AGENTS.md §4.1). Everything here is decorative: aria-hidden, non-interactive,
 * and never the only thing carrying information. If the texture fails to load,
 * the gradient underneath must still hold the composition.
 */
import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/components/ui-kit/cx";

/* ------------------------------------------------------------------ Grain */

/**
 * Uniform film grain over the whole field. Density is deliberately constant —
 * graining only the dark areas reads as a compression artifact.
 */
export function Grain({ opacity = 0.5 }: { opacity?: number }) {
  return <div aria-hidden className="art-grain" style={{ opacity }} />;
}

/* --------------------------------------------------------- GradientField */

export type GradientFieldProps = {
  /** OKLCH stops, bottom to top of the CSS gradient string. */
  stops?: string[];
  /** Gradient angle in degrees. 180 = top-to-bottom, the poster default. */
  angle?: number;
  /** Grain opacity; 0 disables it (the teal reference board has none). */
  grain?: number;
  className?: string;
  children?: ReactNode;
};

/**
 * The SŌM board: one gradient carrying the entire composition, grained so the
 * midtones do not band. Stops interpolate in OKLCH — sRGB turns warm gradients
 * muddy through the middle.
 */
export function GradientField({
  stops = [
    "oklch(0.18 0.06 30)",
    "oklch(0.42 0.18 30)",
    "oklch(0.68 0.21 45)",
    "oklch(0.97 0.02 70)",
  ],
  angle = 180,
  grain = 0.5,
  className,
  children,
}: GradientFieldProps) {
  return (
    <div className={cx("relative overflow-hidden", className)}>
      <div
        aria-hidden
        className="absolute inset-0"
        style={{ background: `linear-gradient(${angle}deg, ${stops.join(", ")})` }}
      />
      {grain > 0 && <Grain opacity={grain} />}
      {children && <div className="relative">{children}</div>}
    </div>
  );
}

/* ---------------------------------------------------------------- Slats */

/**
 * The efektly board: frosted vertical slats over a single blurred hot core.
 * The core is the accent as a *light source* rather than a fill.
 */
export function SlatField({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cx("relative overflow-hidden bg-ink-950", className)}>
      <div aria-hidden className="art-core" />
      <div aria-hidden className="art-slats" />
      <Grain opacity={0.3} />
      {children && <div className="relative">{children}</div>}
    </div>
  );
}

/* ------------------------------------------------------------- Halftone */

/**
 * The Colab board's cross-hatch grid, masked to a radial falloff so it
 * dissolves into scattered marks at the edges instead of stopping at a hard box.
 */
export function HalftoneField({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  const fade =
    "radial-gradient(60% 60% at 50% 45%, #000 0%, #000 45%, transparent 85%)";
  return (
    <div className={cx("relative overflow-hidden bg-ink-950", className)}>
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(55% 55% at 50% 40%, var(--accent-soft), transparent 70%)",
        }}
      />
      <div
        aria-hidden
        className="art-halftone"
        style={{ maskImage: fade, WebkitMaskImage: fade }}
      />
      {children && <div className="relative">{children}</div>}
    </div>
  );
}

/* ---------------------------------------------------------------- Dither */

const BAYER_8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];

/**
 * True 1-bit ordered dithering, as an SVG threshold pattern rather than a
 * canvas — it stays crisp at any size, needs no client JS, and survives SSR.
 *
 * `scale` is the size of one dither cell in px. Keep it large enough (2px+)
 * that the matrix reads as a texture rather than as noise.
 */
export function DitherField({
  scale = 3,
  className,
  children,
}: {
  scale?: number;
  className?: string;
  children?: ReactNode;
}) {
  const cell = scale;
  const size = cell * 8;

  // Each matrix entry becomes a dot whose radius tracks its threshold, so the
  // tile darkens smoothly when it is composited against a gradient.
  const dots = BAYER_8.flatMap((row, y) =>
    row.map((threshold, x) => {
      const r = (1 - threshold / 64) * (cell * 0.62);
      return (
        <circle
          key={`${x}-${y}`}
          cx={x * cell + cell / 2}
          cy={y * cell + cell / 2}
          r={Math.max(r, 0.12)}
        />
      );
    }),
  );

  return (
    <div className={cx("relative overflow-hidden bg-ink-950", className)}>
      <svg
        aria-hidden
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern
            id="dither-bayer"
            width={size}
            height={size}
            patternUnits="userSpaceOnUse"
          >
            <g fill="currentColor">{dots}</g>
          </pattern>
          <linearGradient id="dither-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#fff" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0.05" />
          </linearGradient>
          <mask id="dither-mask">
            <rect width="100%" height="100%" fill="url(#dither-fade)" />
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="url(#dither-bayer)"
          mask="url(#dither-mask)"
          className="text-paper"
        />
      </svg>
      {children && <div className="relative">{children}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ Scrim */

/**
 * The mandatory layer between artwork and anything placed on it (AGENTS.md
 * §4, references §4). A mark or a line of type never sits on bare art.
 */
export function Scrim({
  from = 0.4,
  to = 0.92,
  style,
}: {
  from?: number;
  to?: number;
  style?: CSSProperties;
}) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{
        background: `linear-gradient(180deg, rgb(11 10 9 / ${from}) 0%, rgb(11 10 9 / ${to}) 100%)`,
        ...style,
      }}
    />
  );
}
