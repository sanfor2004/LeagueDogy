# Art Direction — League Dogy

Decoded from the reference boards supplied on 2026-09-28. This file is the visual brief;
[`../AGENTS.md`](../AGENTS.md) §4 is the enforceable rule set. When they disagree,
AGENTS.md wins.

> **Drop the source PNGs in this folder** next to this file. They arrived as conversation
> attachments, not files on disk, so they could not be written automatically. Suggested
> names are given per board below. They are reference only — never imported by `src/`.

---

## 0. The governing idea

> **Art is soft, atmospheric and heavily textured. UI is sharp, thin, precise and quiet.**

Every one of the five boards does exactly this and nothing else. A vast, slow, noisy field
of color fills the frame; a very small amount of very precise type sits on top of it. The
tension between those two registers *is* the design. There is no third register — no
decorative furniture, no drop shadows, no glows, no borders around the art.

The failure mode to avoid is the middle: a surface that is neither properly atmospheric nor
properly crisp. Half-blurred cards, soft-edged buttons, gradient-filled text. Pick a side
per element.

---

## 1. The boards

### 1.1 SŌM — "State of Mind"
`som-gradient-poster.png` · 3:4 poster

A single vertical gradient running the full height: near-black oxblood at the top → deep
red → saturated orange through the middle → blowing out to white at the very bottom. Fine
film grain is laid over the *entire* field at a consistent density, including the dark
areas, which is what stops the gradient banding and gives it the physical, printed quality.

Type is a single centered lockup at optical center (slightly above true center): a thin
line-drawn globe mark, a light-weight sans wordmark at a generous size, and a two-line sub
in a lighter weight and much smaller size, left-aligned to the wordmark's stem. Everything
is pure white. A small ® sits at cap height.

**Takeaway:** a gradient can be the entire composition if the grain is uniform and the type
is small, centered and calm. Do not add anything else to a surface like this.

### 1.2 efektly — real-time visual effects lab
`efektly-stripes.png` · 1:1

Warm off-white cream ground. Vertical translucent panels of varying widths overlay the
frame like frosted glass slats — each one shifts the tone slightly, some lighter, some
warmer. Behind and through them, an intense saturated orange core glows from the vertical
center, heavily blurred, bleeding outward and dissipating before it reaches the edges.

The lockup: a rounded-square solid tile holding an abstract geometric mark, then a
light-weight sans wordmark, both in white and sitting *inside* the brightest part of the
orange so they read as knocked out of it. Below, a tiny wide-tracked uppercase tagline in
white at maybe 1/6 the wordmark size.

**Takeaway:** the light-ground counterpart to SŌM. Vertical slat structure + one blurred
hot core + knockout white type. The tracking on the tagline (~0.2em) is doing most of the
"designed" work.

### 1.3 Teal bloom mark
`teal-mesh-mark.png` · 4:5

A soft multi-stop mesh gradient — pale cyan-white in the upper left, through mid teal, to
near-black in the lower right. No hard edges anywhere; the light source reads as diffuse
and off-frame. No visible grain, unlike SŌM — this one is pure smooth falloff.

A single pale mint-white mark sits slightly right of center: seven organic ellipses at
varying sizes and rotations, clustered like a paw or a bloom. Solid fill, no outline, no
gradient on the mark itself. A tiny © glyph floats at the cluster's right edge.

**Takeaway:** the cold-temperature twin of the orange boards, and the proof that the accent
system needs to be temperature-swappable rather than a fixed hue. Also: organic solid
shapes, not outlines, and never a gradient inside a mark.

### 1.4 Colab — "Nature doesn't guess"
`colab-dither-poster.png` · 3:4

Pure black ground. A large butterfly-or-bloom form rendered entirely as a **cross-hatch
halftone dither** — a regular grid of tiny `+` marks whose size and color encode the
underlying image, in muted teal, cream and a small amount of amber. At the edges the grid
dissolves into scattered individual marks against the black.

Type underneath: a large, tight, white sans headline set in three lines, with **exactly one
word** — the brand — set in a high-contrast italic didone serif. Beneath it, small centered
two-line body copy at maybe 1/4 the headline size. Then a beveled Windows-95-style gray
button with pixel-edged mono type reading "Get Colab". Footer row: URL hard-left, a
lowercase line centered, a small pill badge hard-right.

**Takeaway:** the single most useful board. It shows the full stack — dithered art, a
neutral headline with one serif accent word, and a deliberately retro-digital control — and
it shows that the retro control works *because* it is the only one on the page.

### 1.5 1-bit Bayer clouds
`bayer-dither-clouds.png` · 1:1, low resolution

Pure black-and-white ordered dithering of a cloudscape. The 4×4/8×8 Bayer matrix is plainly
visible as a regular crosshatch in the midtones. Hard pixel edges, no anti-aliasing, no
grayscale — every pixel is on or off. Low resolution, so the pixels are large enough to
read as a texture rather than as noise.

**Takeaway:** the raw algorithm, isolated. This is the texture primitive the other boards
dress up. Implement it literally — an ordered Bayer threshold, not a random-noise
approximation.

---

## 2. What carries over

### 2.1 Two registers, never blended
Art surfaces: gradient, blur, grain, dither, halftone. Soft, slow, edge-to-edge.
UI surfaces: 1px lines, flat fills, tight type, exact spacing. Sharp, fast, quiet.
Nothing is allowed to be 50% of each.

### 2.2 One temperature per surface
Warm (orange) **or** cold (teal) — never both in one frame. The boards are absolutely
disciplined about this, and it's why each one reads as a single object. This is what the
`data-accent` swap in the token system exists to serve.

### 2.3 The accent is a signal
In every board the saturated color is a *light source*, not a fill. It comes from one
place, it falls off, and the type sits in or beside it. Translated to UI: ≤5% of a screen
is accent, and ideally one element.

### 2.4 Type does the work through restraint
Three moves, repeated across all boards:
1. **Tiny uppercase, very wide tracking** (0.12–0.2em) for labels and taglines.
2. **One italic serif word** inside an otherwise neutral sans headline. Exactly one.
3. **Mono for anything countable** — numbers, IDs, status lines.

### 2.5 Retro-digital as a single accent
The dither texture and the beveled button are period-specific and load-bearing *because
they are rare*. One per view. A whole interface of beveled controls is a different, worse
design.

### 2.6 Grain is uniform or absent
SŌM grains the entire field at one density. The teal board has none. Never grain only the
dark parts — that reads as a compression artifact, not a texture.

---

## 3. Implementation notes

| Effect | How |
|---|---|
| Ordered dither | Bayer 4×4 or 8×8 threshold matrix. Canvas or an SVG filter. Never `filter: blur` + posterize. |
| Halftone cross-hatch | Tiled SVG pattern of `+` marks; scale each mark by sampled luminance. |
| Film grain | Tiled fractal-noise PNG or `feTurbulence`, 4–6% opacity, `mix-blend-mode: overlay`, one density across the whole field. |
| Gradient field | Multi-stop CSS gradient in **OKLCH** so the midtones don't go muddy. Grain on top hides any residual banding. |
| Vertical slats | Absolutely positioned translucent columns of varied width over a blurred radial core. |
| Blurred core | Large `radial-gradient` + heavy `filter: blur()` on its own layer, behind the slats. |

Art layers are **decorative**: `aria-hidden="true"`, `pointer-events: none`, and they must
never be the only thing carrying information.

Every art layer needs a `prefers-reduced-motion` path (freeze animation) and must stay
legible if the texture fails to load — the gradient underneath carries the composition.

---

## 4. Hard don'ts

- No neon glow, no RGB, no bevel-and-emboss outside the one deliberate retro control.
- No gradient inside a logo mark or inside type.
- No drop shadows on flat UI. Shadows only for things that genuinely float.
- No blur on a UI element — blur belongs to the art layer.
- No second serif word in a headline.
- No mixing warm and cold accents in one frame.
- Never place a mark on artwork without a scrim between them.
- Never combine League Dogy marks with Riot or League of Legends logos.
