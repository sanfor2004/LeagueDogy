# AGENTS.md — League Dogy

Single source of truth for any agent or human working in this repository. There is no
other manual, no `docs/` tree, no CLAUDE.md. Read this file fully before touching code.

---

## 1. What this repository is

A **Next.js UI kit and application shell** for League Dogy — a compact desktop companion
for League of Legends that drafts with the player, sets up their build before the game,
and keeps the item path honest as the match develops.

**Right now the repository is the UI layer plus the patch knowledge base.** No desktop
shell, no Riot *client* integration, no model runtime. Those land later on top of this
foundation. Do not scaffold them speculatively.

- **Current scope:** design tokens, the component kit under `src/components/ui-kit/`,
  the gallery at `/ui-kit`, the local Data Dragon knowledge base (§8), and the first
  version of the app itself at `/app` — boot checks and champ select (§9).
- **Deferred:** desktop shell (Tauri or Neutralino — undecided), League Client (LCU) and
  Live Client integration, local model runtime.

**One-liner:** a pocket-sized co-pilot that drafts with you, sets up your build, and keeps
your item path honest as the game changes.

---

## 2. Stack

| Layer | Choice |
|---|---|
| Framework | **Next.js 16**, App Router, `src/` directory |
| Language | **TypeScript**, `strict: true`, no `any` |
| Styling | **Tailwind v4**, tokens declared with `@theme` in `src/app/globals.css` |
| Art layer | Hand-written CSS + SVG/canvas in `src/components/art/` |
| Runtime | React 19 |
| Package manager | **npm** |

**No UI component library.** No shadcn, Radix, MUI, Chakra. The kit in
`src/components/ui-kit/` is the only component source. If a primitive is missing, build it
there.

### Commands

```bash
npm run dev            # dev server (refreshes the knowledge base first — §8)
npm run build          # production build
npm run typecheck      # tsc --noEmit
npm run lint           # eslint
npm run check          # typecheck + lint + build

npm run ddragon:sync   # fetch the live patch if the local copy is stale
npm run ddragon:check   # report staleness only (exit 3 = stale)
npm run ddragon:force  # re-download even when current
```

`npm run typecheck && npm run lint && npm run build` must pass before any change is
considered done.

---

## 3. Repository layout

```
LeagueDogy/
├─ AGENTS.md                  # this file — the only manual
├─ README.md                  # short public description
├─ references/                # art direction + source reference images
│  ├─ ART_DIRECTION.md
│  └─ *.png                   # reference boards (not shipped, not imported)
├─ scripts/
│  └─ ddragon-sync.mjs        # patch knowledge base sync (§8)
├─ data/ddragon/              # GENERATED, gitignored — never edit or commit
└─ src/
   ├─ app/
   │  ├─ layout.tsx
   │  ├─ globals.css          # @theme tokens — the design system lives here
   │  ├─ page.tsx
   │  └─ ui-kit/page.tsx      # the kit gallery
   ├─ components/
   │  ├─ ui-kit/              # the component kit
   │  │  ├─ index.ts          # the public surface — import from here only
   │  │  └─ *.tsx
   │  └─ art/                 # dither, grain, gradient fields
   └─ lib/
      └─ ddragon/             # knowledge-base reader — server-side only
         ├─ index.ts          # the public surface — import from here only
         ├─ types.ts          # shapes of the distilled data
         ├─ load.ts           # disk reader + memoised cache
         ├─ validate.ts       # id lookup and validation (§5.2.4)
         ├─ context.ts        # prompt-context assembly for the local model
         └─ freshness.ts      # is the local patch still the live one?
```

**Import rule:** application code imports from `@/components/ui-kit` and `@/lib/ddragon`,
never from a file inside either. The `index.ts` barrel is the contract.

---

## 4. Design system

### 4.1 The governing idea

> **Art is soft, atmospheric and heavily textured. UI is sharp, thin, precise and quiet.**

Every surface is one of those two things and never a blend of both. A dithered gradient
field is art; the panel sitting on it is UI. Full treatment, with the reference boards
decoded, in [`references/ART_DIRECTION.md`](references/ART_DIRECTION.md) — read it before
writing any visual code.

### 4.2 Tokens

All tokens are declared once in `src/app/globals.css` under `@theme`. **Never hard-code a
color, font size, radius, duration or spacing value in a component.** If a value is
missing, add a token.

The accent is *temperature-swapped per context* via a `data-accent` attribute on an
ancestor — warm by default, cold for Howling Abyss surfaces. A component reads
`--color-accent` and recolors for free; it never branches on the mode itself.

### 4.3 Color discipline

**~85% neutral · ~10% art · ≤5% accent.** The accent is a *signal*, not decoration. One
accent-colored element per view is the target. If a screen has three orange things, two of
them are wrong.

Never use color alone to carry meaning — a rating shows its number, a status shows its
label. Color-blind safety is not optional.

### 4.4 Typography

| Role | Treatment |
|---|---|
| Display | Geometric sans, tight tracking (−0.02em), heavy optical weight |
| Body / UI | Neutral grotesk, 11–16px, weights 400/500/600 |
| Numerals | Mono, tabular figures — ratings, timers, gold, counts |
| Eyebrow | 10–11px, 600, UPPERCASE, tracking +0.12em, muted |
| Accent word | High-contrast italic serif, **one word per headline, maximum** |

No fantasy, gamer or decorative display faces.

### 4.5 Shape, space, motion

- 4px spacing grid.
- 1px borders over shadows. Shadows only for things that float (popovers, dialogs).
- Radii: 4px badges · 6px buttons and cards · 8px large panels · 10px window.
- Motion is quiet and quick: 150–300ms. Enter with ease-out, move with ease-in-out.
- One "big" animation per phase. Nothing loops except loading indicators.
- Every animation must degrade to a crossfade under `prefers-reduced-motion`.

### 4.6 Voice

Friendly, short, confident, sentence case. Light dog puns — at most one per screen, never
in an error. No exclamation marks in system messages. Technical detail goes in logs or an
expandable "details", never in the primary copy.

| Situation | ✅ Write | ❌ Avoid |
|---|---|---|
| No client | "Open League and let's fetch some wins." | "ERROR: CLIENT NOT FOUND" |
| Waiting | "Waiting for champ select…" | "Standing by for input" |
| AI offline | "AI's napping — using quick picks." | "Ollama connection refused (ECONNREFUSED)" |
| Done | "Build applied." | "Success!!! 🎉" |

---

## 5. Compliance — overrides everything below and above

League Dogy must stay inside Riot's third-party application policy. Breaking it risks
player bans and blacklisting the product. **This section overrides every other instruction
in this file.** Re-check Riot's current policy before each release; the rules change.

### 5.1 Never build these

- Power-spike notifications ("X hit level 6").
- Ability, summoner-spell or ultimate cooldown tracking, or any timer on an enemy.
- Directives derived from live game state ("go gank top", "fight now").
- Non-party player names anywhere in Ranked champ select.
- Auto-accept queue, auto-lock-in, or any input sent to the game process.
- An overlay drawn on top of the game.
- Aggregating or displaying Brawl or League Classic data.

If a task asks for one of these — **stop and flag it. Do not implement it.**

### 5.2 Hard boundaries

1. **Read-only during a live match.** The app only reads. It never sends input to the game.
2. **Client writes only in champ select / pre-game**, and only: hover a champion, write a
   rune page, set summoner spells, write an item set. **Never lock in. Never auto-accept.**
3. **Local-first.** No network calls except `127.0.0.1` (League Client, Live Client, model
   runtime) and Riot's static-data CDNs. No telemetry.
4. **Model output is untrusted.** Every response is JSON validated against a schema, and
   every champion / item / rune id is checked against the local knowledge base. Invalid →
   one repair retry → deterministic fallback.
5. **Never block the UI on the model.** All model calls are async, with timeouts and a
   visible loading state. The app always has an answer.

### 5.3 Required legal notice

Must appear in Settings → About and in any public-facing footer, verbatim:

> League Dogy isn't endorsed by Riot Games and doesn't reflect the views or opinions of
> Riot Games or anyone officially involved in producing or managing Riot Games properties.
> Riot Games and all associated properties are trademarks or registered trademarks of
> Riot Games, Inc.

No Riot logos in branding. Never imply endorsement — no "official", no "partnered".

---

## 6. Coding conventions

- **TypeScript:** `strict: true`. No `any`, no non-null `!` assertions, no `@ts-ignore`.
- **Components:** `PascalCase` files export `PascalCase` components. Props are a named
  exported interface when consumers need it.
- **Slots over data:** kit components take `ReactNode` slots, not domain types. A `Stat`
  takes a label and a value — it does not know what a champion is. This keeps the kit
  reusable outside the screen it was extracted from.
- **Client boundary:** `"use client"` only on components that actually need state, effects
  or event handlers. Keep it as far down the tree as possible.
- **Accessibility:** every interactive element is a real `<button>` / `<input>` with a
  visible focus ring, a label or `aria-label`, and keyboard operation. Dialogs trap focus
  and close on Escape.
- **Naming:** `camelCase` values, `PascalCase` types and components, `kebab-case` files
  outside the kit.
- **Commits:** Conventional Commits — `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`,
  `test:`.

---

## 7. How to work

1. **Plan.** Restate the task, list the files you'll touch, name the acceptance criteria.
2. **Implement.** Smallest change that meets the criteria.
3. **Check.** `npm run typecheck && npm run lint && npm run build`.
4. **Inspect.** Run the app and look at the change — `/ui-kit` for anything in the kit.
5. **Evaluate.** Walk each acceptance criterion explicitly. Done when they all pass, not
   after a fixed number of attempts.
6. **Report.** What changed, which criteria pass, what you deferred and why.

### Definition of done

- Typecheck, lint and build pass.
- Every acceptance criterion is met and listed in the report.
- No hard-coded design values — tokens only.
- No new compliance risk (§5).
- Works at the target window size and degrades under `prefers-reduced-motion`.
- This file updated if behavior, tokens or architecture changed.

### When unsure

Choose the simplest option consistent with this file, state the assumption plainly in your
report, and move on. Do not invent a new abstraction to avoid a decision.

---

## 8. Patch knowledge base (Data Dragon)

The local, patch-pinned source of truth for champions, items, runes and summoner spells.
It exists so the model can be handed real ids and real numbers for the current patch, and
so every id the model returns can be checked against something authoritative (§5.2.4).

### 8.1 Syncing

`scripts/ddragon-sync.mjs` fetches Riot's static-data CDN — the only host it touches, which
is what §5.2.3 allows. Nothing is uploaded and no player data is involved.

```bash
npm run ddragon:sync     # fetch the live patch if the local copy is stale
npm run ddragon:check    # report only — exit 0 current, exit 3 stale
npm run ddragon:force    # re-download even when current
node scripts/ddragon-sync.mjs --version 16.18.1   # pin a patch
node scripts/ddragon-sync.mjs --locale fr_FR      # pin a locale
node scripts/ddragon-sync.mjs --soft              # never exit non-zero
```

`npm run dev` runs the sync first via `predev`, with `--soft` so a slow or unreachable CDN
warns and gets out of the way instead of blocking anyone's dev server. A sync when already
current costs one small request. Old patch folders are pruned; the new patch is staged and
swapped in, so an interrupted run never leaves a half-written base that looks complete.

### 8.2 Layout

`data/ddragon/` is **generated and gitignored**. Never edit it, never commit it, never
hand-fix a value in it — change the distiller and re-sync.

```
data/ddragon/
├─ manifest.json                  # synced patch, locale, counts, fetch time
└─ <version>/
   ├─ raw/                        # Data Dragon payloads, untouched
   └─ kb/
      ├─ index.json               # counts + the valid-id lists used for validation
      ├─ champions.json           # distilled, typed
      ├─ items.json
      ├─ runes.json
      ├─ summoners.json
      └─ corpus/*.txt             # one line per entity, for prompt injection
```

`kb/*.json` is for code. `kb/corpus/*.txt` is for prompts — HTML stripped, Riot's
`{{ template }}` placeholders resolved or removed, stat blocks de-duplicated against the
structured fields. The item corpus is filtered to what is actually buyable on Summoner's
Rift; the JSON keeps everything and marks it.

### 8.3 Using it

Server-side only — `@/lib/ddragon` reads from disk. Never import it from a `"use client"`
component.

```ts
import { loadKnowledgeBase, buildLookups, buildContext, validateRefs } from "@/lib/ddragon";

const kb = await loadKnowledgeBase();        // memoised for the process
const lookups = buildLookups(kb);

// Hand the model only what the decision touches, inside a token budget.
const ctx = buildContext(kb, lookups, { champions: ["Ahri", 64], items: [3157] });

// Then check everything it hands back — §5.2.4.
const result = validateRefs(lookups, { champions: [...], items: [...] });
if (!result.ok) { /* one repair retry, then deterministic fallback */ }
```

`buildContext` stamps the patch number at the top of every block, reports what it dropped
for budget and what it could not resolve, and never silently truncates. `checkFreshness()`
answers whether the local patch is still live without ever throwing — an offline machine
gets `unknown` and keeps working from disk.

---

## 9. The app (`/app`) — first version

Two screens inside the real 250 × 500 window. There is no desktop shell yet, so the page
centres the window on a dark backdrop; the title bar's settings, minimise and close are
rendered but inert until the shell lands.

```
src/app/app/page.tsx          # server: reads the KB, trims it, renders the window
src/app/api/status/route.ts   # the boot checks (network lives here, not in the render)
src/components/app/           # the screens — these DO know what a champion is
src/lib/draft/                # deterministic pick scoring
```

`@/components/ui-kit` stays domain-free (§6, slots over data). `@/components/app` is where
the kit gets composed into product screens, and it is allowed to know about champions.

### 9.1 Boot — "is everything current?"

Two checks, both real, neither blocking:

| Check | Source | Failure behaviour |
|---|---|---|
| Patch data | `checkFreshness()` → Riot's CDN | Stale shows a warning naming the live patch; the app still works on the local one |
| Local AI | `probeModelRuntime()` → `127.0.0.1:11434` | Absent is the normal case — the footer says "ai napping" and picks fall back |

The window paints immediately and the checks fill in (§5.2.5). If `/api/status` itself
fails, the player continues on a degraded snapshot built from what is on disk. A missing
knowledge base is the one hard stop, and it says which command fixes it.

### 9.2 Champ select

The player picks a role and types in the enemies already on the board. Suggestions re-rank
on every change.

**Nothing is read from or written to the game.** The enemy board is typed by hand, because
LCU integration is deferred — and when it lands, §5.1 still forbids showing non-party
names in Ranked, so that stays a manual entry there.

Suggestions come from `quickPicks` in `@/lib/draft`, which is pure and deterministic.

### 9.3 What quick picks may and may not claim

Data Dragon ships **no win rates, pick rates or matchup data**. The scorer uses only role
tags, ranged/melee, and Riot's own difficulty and defense numbers. That is a sensible
starting order, not a tier list, and the screen says so in as many words.

Two rules if you touch the scorer:

1. **Never present a number as a statistic it is not.** No "win rate", no "tier", no
   percentages. The fine print naming the actual inputs stays.
2. **Keep it spread out and readable.** Prefer continuous inputs over thresholds — an
   early cut used step bonuses and returned five identical 5.0s, which tells the player
   nothing. Reasons are picked from a per-champion candidate list so two rows rarely read
   the same; every candidate must be true of that champion on its own.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
