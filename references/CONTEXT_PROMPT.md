# Context prompt — League Dogy

Paste everything below the line into a new Claude chat. It is written to be read cold, by
someone with no access to the repository.

---

## Who you are and what this is

You are helping me build **League Dogy**, a pocket-sized desktop co-pilot for League of
Legends. Its job, in one line: *it drafts with you, sets up your build before the game
loads, and keeps your item path honest as the match changes.*

The repository today is **the UI layer plus the patch knowledge base** — a Next.js app
holding a design system, a component kit, a local mirror of Riot's static patch data, and
the first two screens of the real product. It is not yet a desktop app.

The repo has one manual: `AGENTS.md` at the root. There is no `docs/` tree and no
`CLAUDE.md`. If anything below and `AGENTS.md` disagree, `AGENTS.md` wins. Everything in
this prompt is a faithful summary of that file plus the code as it actually stands.

---

## 1. Stack

| Layer | Choice |
|---|---|
| Framework | Next.js **16.3.6**, App Router, `src/` directory, Turbopack dev |
| Language | TypeScript, `strict: true` — no `any`, no `!` non-null, no `@ts-ignore` |
| UI runtime | React **19.2.8** |
| Styling | Tailwind **v4**, tokens declared with `@theme` in `src/app/globals.css` |
| Fonts | `next/font/google` — Inter (sans), JetBrains Mono (mono), Instrument Serif italic (accent word only) |
| Art layer | Hand-written CSS + SVG/canvas in `src/components/art/` |
| Package manager | npm |
| Path alias | `@/*` maps to `./src/*` |

**There is no UI component library and none may be added.** No shadcn, Radix, MUI,
Chakra, Headless UI. `src/components/ui-kit/` is the only component source. If a
primitive is missing, build it there.

**Next.js 16 is newer than your training data.** APIs, conventions and file structure may
differ from what you remember. Before writing Next-specific code, read the relevant guide
under `node_modules/next/dist/docs/`. `next dev` also injects a block of agent rules into
the bottom of `AGENTS.md` saying exactly this — that block is generated, so don't try to
strip it out of a diff.

### Commands

```bash
npm run dev            # dev server on :3000 (runs the patch sync first, see section 4)
npm run build          # production build
npm run typecheck      # next typegen && tsc --noEmit
npm run lint           # eslint
npm run check          # typecheck + lint + build

npm run ddragon:sync   # fetch the live patch if the local copy is stale
npm run ddragon:check  # report staleness only (exit 0 current, exit 3 stale)
npm run ddragon:force  # re-download even when current
```

`npm run typecheck && npm run lint && npm run build` must pass before any change counts
as done.

### Routes

| Route | What it is |
|---|---|
| `/` | Landing page — poster composition over a gradient art field |
| `/app` | **The product.** The real 250 x 500 window, centred on a dark page |
| `/ui-kit` | Component gallery, rendered in both accent temperatures |
| `/api/status` | The boot checks — patch freshness plus local model probe |

---

## 2. Repository layout

```
LeagueDogy/
├─ AGENTS.md                  # the only manual — the source of truth
├─ README.md                  # short public description
├─ references/
│  ├─ ART_DIRECTION.md        # the visual brief, decoded from reference boards
│  └─ *.png                   # reference images — never imported by src/
├─ scripts/
│  └─ ddragon-sync.mjs        # patch knowledge base sync (~580 lines, plain Node)
├─ data/ddragon/              # GENERATED + GITIGNORED — never edit or commit
└─ src/
   ├─ app/
   │  ├─ layout.tsx           # fonts, metadata, data-accent="warm" on <html>
   │  ├─ globals.css          # @theme tokens — the entire design system
   │  ├─ page.tsx             # landing
   │  ├─ ui-kit/page.tsx      # the gallery (~730 lines)
   │  ├─ app/page.tsx         # server: loads the KB, trims it, renders the window
   │  └─ api/status/route.ts  # boot checks (network lives here, not in a render)
   ├─ components/
   │  ├─ ui-kit/              # the kit — domain-free, slots only
   │  │  ├─ index.ts          # THE public surface — import from here only
   │  │  ├─ text.tsx button.tsx input.tsx surface.tsx data.tsx nav.tsx feedback.tsx
   │  │  └─ cx.ts
   │  ├─ art/index.tsx        # Grain, GradientField, SlatField, HalftoneField,
   │  │                       # DitherField, Scrim — decorative, aria-hidden
   │  └─ app/                 # the product screens — these DO know what a champion is
   │     ├─ index.ts          # public surface
   │     ├─ app-window.tsx    # the 250x500 shell, phase state, footer status
   │     ├─ boot-screen.tsx   # startup checks
   │     ├─ champ-select.tsx  # role, enemy board, suggestions
   │     └─ types.ts          # Phase, StatusSnapshot
   └─ lib/
      ├─ ddragon/             # knowledge-base reader — SERVER ONLY
      │  ├─ index.ts          # public surface
      │  ├─ types.ts          # shapes of the distilled data
      │  ├─ load.ts           # disk reader plus process-level memo cache
      │  ├─ validate.ts       # id lookup and validation
      │  ├─ context.ts        # prompt-context assembly for a local model
      │  └─ freshness.ts      # is the local patch still the live one?
      ├─ draft/               # deterministic pick scoring
      │  └─ index.ts types.ts quick-picks.ts
      └─ model/probe.ts       # is a local model runtime listening?
```

**Import rule, enforced by convention:** application code imports from
`@/components/ui-kit`, `@/components/app`, `@/lib/ddragon` and `@/lib/draft` — never from
a file inside any of them. The `index.ts` barrel is the contract.

---

## 3. What exists and what is deliberately absent

**Exists:** design tokens, the component kit, the art layer, the gallery, the Data Dragon
knowledge base and its sync script, and the app's first two screens (boot checks and champ
select) inside the real window size.

**Deferred — do not scaffold speculatively:**

- The desktop shell. Tauri vs Neutralino is undecided. Because there is no shell, `/app`
  centres the window on a dark page, and the title bar's settings / minimise / close
  buttons are rendered but `disabled`.
- League Client (LCU) and Live Client API integration. Nothing is read from or written to
  the game today.
- The local model runtime. Only a liveness probe exists.

---

## 4. The patch knowledge base (Data Dragon)

This is the spine of the whole thing, so understand it before touching anything near it.

### Why it exists

Two reasons. A local model needs to be handed **real ids and real numbers for the current
patch**, and every id the model hands back needs to be **checked against something
authoritative** before the app acts on it.

### Syncing

`scripts/ddragon-sync.mjs` fetches Riot's static-data CDN (`ddragon.leagueoflegends.com`)
— the only host it touches. Nothing is uploaded; no player data is involved.

```bash
node scripts/ddragon-sync.mjs                    # sync if stale
node scripts/ddragon-sync.mjs --check            # report only; exit 3 = stale
node scripts/ddragon-sync.mjs --force            # re-download even when current
node scripts/ddragon-sync.mjs --version 16.18.1  # pin a patch
node scripts/ddragon-sync.mjs --locale fr_FR     # pin a locale (default en_US)
node scripts/ddragon-sync.mjs --no-prune         # keep older patch folders
node scripts/ddragon-sync.mjs --soft             # never exit non-zero
```

`npm run dev` runs it first via a `predev` hook with `--soft`, so a slow or unreachable
CDN warns and gets out of the way instead of blocking the dev server. A sync when already
current costs one small request. Old patch folders are pruned; the new patch is staged in
a temp folder and swapped in, so an interrupted run never leaves a half-written base that
looks complete. Fetches retry 3x with exponential backoff, 60s timeout.

### Layout

`data/ddragon/` is generated and gitignored. **Never edit it, never commit it, never
hand-fix a value in it** — change the distiller in the script and re-sync.

```
data/ddragon/
├─ manifest.json                  # synced patch, locale, counts, fetch time, paths
└─ <version>/
   ├─ raw/                        # Data Dragon payloads, untouched (~5 MB)
   │  └─ championFull.json item.json runesReforged.json summoner.json
   └─ kb/                         # distilled (~1.5 MB)
      ├─ index.json               # counts plus the valid-id lists used for validation
      ├─ champions.json items.json runes.json summoners.json
      └─ corpus/*.txt             # one line per entity, for prompt injection
```

`kb/*.json` is for code. `kb/corpus/*.txt` is for prompts — HTML stripped, Riot's
`{{ template }}` placeholders resolved or removed, stat blocks de-duplicated against the
structured fields. The item corpus is filtered to what is actually buyable on Summoner's
Rift; the JSON keeps everything and marks each item with `onSummonersRift`.

At patch **16.19.1** that is 173 champions, 870 items (254 buyable on Summoner's Rift),
5 rune trees, 62 runes, 34 summoner spells.

### Reading it — server side only

`@/lib/ddragon` touches `node:fs`. **Never import it from a `"use client"` component.**

```ts
import {
  loadKnowledgeBase, buildLookups, buildContext, validateRefs, checkFreshness,
} from "@/lib/ddragon";

const kb = await loadKnowledgeBase();   // memoised for the process; pass true to reload
const lookups = buildLookups(kb);       // every index built in one pass

// Hand the model only what the decision touches, inside a token budget.
const ctx = buildContext(kb, lookups, {
  champions: ["Ahri", 64],   // string id, numeric key or display name all resolve
  items: [3157],
  includeRunes: true,
  tokenBudget: 6000,         // default
});
// ctx.text stamps the patch at the top; ctx.truncated names sections dropped for budget;
// ctx.unresolved names refs that are not in the knowledge base. Nothing is silently lost.

// Then check everything the model hands back.
const result = validateRefs(lookups, { champions: [/* ... */], items: [/* ... */] });
if (!result.ok) { /* one repair retry using describeInvalid(result), then fallback */ }
```

`KnowledgeBaseMissingError` is thrown when the base is absent or unreadable, and its
message already names the command that fixes it. `checkFreshness()` never throws — an
offline machine gets state `"unknown"` and keeps working from disk.

---

## 5. Compliance — this section overrides everything else

League Dogy must stay inside **Riot's third-party application policy**. Breaking it risks
player bans and getting the product blacklisted. Re-check Riot's current policy before
each release; the rules change.

### Never build these

- Power-spike notifications ("X hit level 6").
- Ability, summoner-spell or ultimate cooldown tracking, or any timer on an enemy.
- Directives derived from live game state ("go gank top", "fight now").
- Non-party player names anywhere in Ranked champ select.
- Auto-accept queue, auto-lock-in, or any input sent to the game process.
- An overlay drawn on top of the game.
- Aggregating or displaying Brawl or League Classic data.

**If I ask you for one of these, stop and tell me. Do not implement it.**

### Hard boundaries

1. **Read-only during a live match.** The app only reads. It never sends input to the game.
2. **Client writes only in champ select / pre-game**, and only these four: hover a
   champion, write a rune page, set summoner spells, write an item set. **Never lock in.
   Never auto-accept.**
3. **Local-first.** No network calls except `127.0.0.1` (League Client, Live Client, model
   runtime) and Riot's static-data CDNs. No telemetry, ever.
4. **Model output is untrusted.** Every response is JSON validated against a schema, and
   every champion / item / rune id is checked against the local knowledge base. Invalid
   means one repair retry, then a deterministic fallback.
5. **Never block the UI on the model.** All model calls are async, with timeouts and a
   visible loading state. The app always has an answer.

### Required legal notice

Must appear in Settings, About and in any public-facing footer, verbatim:

> League Dogy isn't endorsed by Riot Games and doesn't reflect the views or opinions of
> Riot Games or anyone officially involved in producing or managing Riot Games properties.
> Riot Games and all associated properties are trademarks or registered trademarks of
> Riot Games, Inc.

No Riot logos in branding. Never imply endorsement — no "official", no "partnered".

---

## 6. The design system

### The governing idea

> **Art is soft, atmospheric and heavily textured. UI is sharp, thin, precise and quiet.**

Every surface is one of those two things and never a blend. A dithered gradient field is
art; the panel sitting on it is UI. The failure mode to avoid is the middle — half-blurred
cards, soft-edged buttons, gradient-filled text. Pick a side per element.
`references/ART_DIRECTION.md` has the full brief; `AGENTS.md` section 4 is the enforceable
rule set.

### Tokens

All tokens live once in `src/app/globals.css` under `@theme`. **Never hard-code a color,
font size, radius, duration or spacing value in a component.** If a value is missing, add
a token.

- **Neutrals:** a warm near-black ramp — `ink-950 #080807` through `ink-100 #e4ddd4`, then
  `paper #f2ede6` and `paper-bright #fff9f0`. Dark by default; the app sits next to the game.
- **Semantic:** `success #3dd68c`, `warning #f2a33a`, `danger #e5484d`.
- **Rating ramp:** `rate-0` through `rate-4`, red to green. The only place a color gradient
  may carry meaning, and even there the number is always printed next to it.
- **Type scale:** `2xs 10px`, `xs 11`, `sm 12`, `base 13`, `md 14`, `lg 16`, `xl 20`,
  `2xl 28`, `3xl 40`, `4xl 56`.
- **Radii:** `xs 2px`, `sm 4` (badges), `md 6` (buttons, cards), `lg 8` (large panels),
  `window 10`.
- **Motion:** `--ease-quiet`, `--ease-move`. 150 to 300ms.
- **Elevation:** `--shadow-pop`, `--shadow-dialog`. Only for things that genuinely float.

### The accent swap

The accent is **temperature-swapped per context** via a `data-accent` attribute on an
ancestor: warm orange `#ee5712` by default, cold teal `#35a8d8` for Howling Abyss
surfaces. `@theme inline` maps `--color-accent` to a live CSS variable, so setting
`data-accent="cold"` on any ancestor recolors the whole subtree. **A component reads
`--color-accent` and recolors for free — it never branches on the mode itself.**

### Color discipline

**About 85% neutral, 10% art, 5% or less accent.** The accent is a *signal*, not
decoration. One accent-coloured element per view is the target. If a screen has three
orange things, two of them are wrong.

**Never use color alone to carry meaning** — a rating prints its number, a status prints
its label. Color-blind safety is not optional.

### Typography

| Role | Treatment |
|---|---|
| Display | Geometric sans, tight tracking (-0.02em), heavy optical weight |
| Body / UI | Neutral grotesk, 11 to 16px, weights 400/500/600 |
| Numerals | Mono, tabular figures — ratings, timers, gold, counts |
| Eyebrow | 10 to 11px, 600, UPPERCASE, tracking +0.12em, muted |
| Accent word | High-contrast italic serif — **one word per headline, maximum** |

No fantasy, gamer or decorative display faces. Three moves repeat across the whole
system: tiny wide-tracked uppercase labels, exactly one italic serif word in an otherwise
neutral headline, and mono for anything countable.

### Shape, space, motion

- 4px spacing grid.
- 1px borders over shadows.
- Motion is quiet and quick, 150 to 300ms. Enter with ease-out, move with ease-in-out.
- One "big" animation per phase. Nothing loops except loading indicators.
- Every animation must degrade to a crossfade under `prefers-reduced-motion`. The global
  rule freezes animation rather than removing it — the composition must still read.

### Voice

Friendly, short, confident, sentence case. Light dog puns — at most one per screen, never
in an error. No exclamation marks in system messages. Technical detail goes in a log or an
expandable "details", never in the primary copy.

| Situation | Write | Avoid |
|---|---|---|
| No client | "Open League and let's fetch some wins." | "ERROR: CLIENT NOT FOUND" |
| Waiting | "Waiting for champ select..." | "Standing by for input" |
| AI offline | "AI's napping — using quick picks." | "Ollama connection refused (ECONNREFUSED)" |
| Done | "Build applied." | "Success!!!" |

---

## 7. The component kit

`@/components/ui-kit` is **domain-free**: components take `ReactNode` slots, never domain
types. A `Stat` takes a label and a value — it does not know what a champion is. That is
what keeps the kit reusable outside the screen it was extracted from.

What's in the barrel:

- **Typography** — `Display`, `AccentWord`, `Heading`, `Text`, `Eyebrow`, `Mono`, `FinePrint`
- **Actions** — `Button` (variants `primary | outline | ghost | danger | retro`, sizes
  `sm | md | lg`), `IconButton` (label required — it becomes the accessible name),
  `ButtonRow`, `Spinner`
- **Forms** — `Field`, `Input`, `Textarea`, `Select`, `AskRow`, `Switch`, `Checkbox`, `Slider`
- **Surfaces** — `Shell` (sets `data-accent`), `Panel`, `PanelHeader`, `Card`, `TitleBar`,
  `Divider`, `BodyScroll`, `FooterBar`
- **Data** — `Chip`, `StatusDot`, `Stat`, `StatGrid`, `Meter`, `Rating`, `ratingColor`,
  `Row`, `RowList`, `Tile`, `TileRow`, `Skeleton`
- **Navigation** — `Tabs` (a real tablist, arrow keys included), `Segmented`, `ContextStrip`
- **Feedback** — `EmptyState`, `Alert`, `Tooltip`, `Dialog` (native `<dialog>`, so focus
  trapping and Escape come from the platform), `Toast`
- `cx` — the class-name joiner

`@/components/art` holds `Grain`, `GradientField`, `SlatField`, `HalftoneField`,
`DitherField` (a real ordered Bayer threshold, not a blur-and-posterize approximation) and
`Scrim`. Art layers are decorative: `aria-hidden="true"`, `pointer-events: none`, and they
never carry information alone. A mark never sits on artwork without a scrim between them.

Browse them all at `/ui-kit`, which renders the kit in both accent temperatures.

---

## 8. The app — how a frame actually gets built

The window is **250 x 500, frameless, dark only**. That size is a hard constraint on every
layout decision — five role labels have to fit across 250px, which is why `ROLE_SHORT`
exists ("Jg", not "Jungle").

### Data flow

1. `src/app/app/page.tsx` is a server component with `export const dynamic =
   "force-dynamic"` — the knowledge base is read from disk, so prerendering it would pin a
   patch into the build output. It calls `loadKnowledgeBase()`, trims the champions through
   `toPickList()` down to the seven fields the browser actually needs (id, key, name,
   roles, rangeType, difficulty, defense), and passes them to `AppWindow`. A
   `KnowledgeBaseMissingError` becomes a state the window knows how to render, not a crash.
2. `AppWindow` (`"use client"`) owns three pieces of state: `phase` (`"boot" | "select"`),
   the `StatusSnapshot`, and the selected `Role`. It renders `TitleBar`, `ContextStrip`,
   the current screen inside `BodyScroll`, and a `FooterBar` showing AI status and patch.
3. `BootScreen` fetches `/api/status` in an effect and shows each check resolving.
4. `ChampSelect` re-ranks suggestions with `useMemo` on every role or enemy-board change.

### Boot — "is everything current?"

Two checks, both real, neither blocking. They live in `/api/status` rather than in a
render because both touch the network, and they run under `Promise.all` so one slow probe
never sinks the other. Neither can reject.

| Check | Source | Failure behaviour |
|---|---|---|
| Patch data | `checkFreshness()` against Riot's CDN, 8s timeout | Stale shows a warning naming the live patch; the app still works on the local one |
| Local AI | `probeModelRuntime()` against `127.0.0.1:11434` (Ollama `/api/tags`), 1.5s timeout | Absent is the **normal** case — the footer says "ai napping" and picks fall back |

The window paints immediately and the checks fill in. If `/api/status` itself fails, the
player continues on a **degraded snapshot** built from what is on disk, plus a "Try again"
button. Before the checks land the footer says "checking", not "offline" — the answer is
unknown, not negative. A missing knowledge base is the one hard stop, and the alert names
the command that fixes it.

### Champ select

The player picks a role from a `Segmented` control and types in the enemies already on the
board (max 5); suggestions re-rank on every change. Enemies are added from a search result
list and removed by clicking their chip.

**Nothing is read from or written to the game.** The enemy board is typed by hand because
LCU integration is deferred — and when it lands, the compliance rules still forbid showing
non-party names in Ranked, so manual entry stays the behaviour there.

### What the quick-pick scorer may and may not claim

`quickPicks` in `@/lib/draft` is pure and deterministic — the same request always returns
the same list, which is exactly what makes it a usable fallback when the model isn't there.

Data Dragon ships **no win rates, no pick rates and no matchup data**. The scorer uses only
role tags, ranged/melee, and Riot's own 1 to 10 difficulty and defense numbers. That is a
sensible starting order, not a tier list, and the screen says so in as many words.

How it scores: a base plus a role-fit bonus (primary tag or secondary flex tag; off-role
champions are excluded entirely rather than ranked last), a small bonus if the champion's
*defining* tag — Data Dragon lists it first — is one the role is built from, a smooth ease
bonus sliding across the difficulty scale, a durability term weighted up when three or
more enemies are melee, and a range edge scaled by the number of melee enemies. Ties break
on difficulty, then name.

**Two rules if you touch it:**

1. **Never present a number as a statistic it is not.** No "win rate", no "tier", no
   percentages. The fine print naming the actual inputs stays on screen.
2. **Keep it spread out and readable.** Prefer continuous inputs over thresholds. An early
   cut used step bonuses and returned five identical 5.0s, which tells the player nothing;
   another rounded to halves and flattened the top of the list to one number. It now
   rounds to tenths. Reasons are picked from a per-champion candidate list so two rows
   rarely read the same — and **every candidate must be true of that champion on its own**,
   because choosing a later one is a readability decision, never a different claim.

---

## 9. Coding conventions

- **TypeScript:** `strict: true`. No `any`, no non-null `!`, no `@ts-ignore`. Prefer
  `readonly` on interface fields and `readonly T[]` on collections — the existing code does
  this consistently.
- **Components:** `PascalCase` files export `PascalCase` components. Props are a named
  exported interface when consumers need it.
- **Slots over data:** kit components take `ReactNode` slots, not domain types.
- **Client boundary:** `"use client"` only on components that actually need state, effects
  or handlers. Keep it as far down the tree as possible. Anything touching `@/lib/ddragon`
  stays on the server.
- **Accessibility:** every interactive element is a real `<button>` or `<input>` with a
  visible focus ring, a label or `aria-label`, and keyboard operation. One focus treatment
  globally; never remove it without replacing it. Dialogs trap focus and close on Escape.
- **Naming:** `camelCase` values, `PascalCase` types and components, `kebab-case` files
  outside the kit.
- **Comments** explain *why*, especially where a decision looks arbitrary — the existing
  code documents rejected alternatives on purpose. Match that density.
- **Commits:** Conventional Commits — `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`,
  `test:`.

---

## 10. How I want you to work

1. **Plan.** Restate the task, list the files you'll touch, name the acceptance criteria.
2. **Implement.** The smallest change that meets the criteria.
3. **Check.** `npm run typecheck && npm run lint && npm run build`.
4. **Inspect.** Run the app and actually look at the change — `/ui-kit` for anything in
   the kit, `/app` for anything in a screen.
5. **Evaluate.** Walk each acceptance criterion explicitly. Done when they all pass, not
   after a fixed number of attempts.
6. **Report.** What changed, which criteria pass, what you deferred and why.

### Definition of done

- Typecheck, lint and build pass.
- Every acceptance criterion is met and listed in the report.
- No hard-coded design values — tokens only.
- No new compliance risk (section 5).
- Works at 250 x 500 and degrades under `prefers-reduced-motion`.
- `AGENTS.md` updated if behavior, tokens or architecture changed.

### When unsure

Choose the simplest option consistent with this prompt and `AGENTS.md`, state the
assumption plainly in your report, and move on. **Do not invent a new abstraction to avoid
a decision.** Ask me only when two readings would lead to genuinely different work.

---

## 11. Current state of the tree

- Git has a single commit (`Initial commit`); everything described above is present in the
  working tree and largely uncommitted.
- `data/ddragon/` is synced to patch **16.19.1**, locale `en_US`.
- No test suite exists yet. `quickPicks`, `validateRefs` and `buildContext` are pure and
  the obvious first candidates if you want one.
- Deferred, in the order they were planned: desktop shell, then LCU / Live Client
  integration, then the local model runtime.

---

## 12. What I want from you now

<!-- Replace this section with your actual request. A good opener: -->

First, give me a one-paragraph summary of what this project is, so I know the context
landed. Then:

**<your task here>**
