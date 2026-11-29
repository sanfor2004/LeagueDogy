# League Dogy

> Draft smarter, build smarter, stay in the game.

A pocket-sized co-pilot for League of Legends: it drafts with you, sets up your build
before the game loads, and keeps your item path honest as the match changes.

**Status:** first version. The design system and component kit, a local Data Dragon mirror
kept pinned to the live patch, and the app's first two screens — startup checks and champ
select — running in the real 250 × 500 window. The desktop shell, League Client
integration and local model runtime land on top of this later.

Champ select is driven entirely by the local patch data: you pick a role, type in who the
enemy has taken, and it re-ranks. Nothing is read from or written to the game.

## Quick start

```bash
npm install
npm run dev
```

- `/` — landing page
- `/app` — **the app**: boot checks, then champ select, in the real 250 × 500 window
- `/ui-kit` — the component gallery, in both accent temperatures

`npm run dev` refreshes the patch knowledge base before it starts. The first run downloads
it (a few seconds); later runs cost one small request when nothing has changed, and skip
themselves entirely if you're offline.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server (syncs the knowledge base first) |
| `npm run build` | Production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run check` | typecheck + lint + build |
| `npm run ddragon:sync` | Fetch the live patch if the local copy is stale |
| `npm run ddragon:check` | Report staleness only (exit 3 = stale) |
| `npm run ddragon:force` | Re-download even when current |

## Patch knowledge base

`data/ddragon/` is a generated, gitignored mirror of Riot's static data for the current
patch — champions, items, runes and summoner spells — in two forms: typed JSON for code,
and a stripped one-line-per-entity corpus for feeding a local model. It is what lets the
app check every id a model returns against something real.

Read it through `@/lib/ddragon` (server-side only); see §8 of
[`AGENTS.md`](AGENTS.md) for the full contract.

## Layout

```
AGENTS.md               # the only manual — read it before touching code
references/             # art direction + reference boards
scripts/                # ddragon-sync.mjs — patch knowledge base sync
data/ddragon/           # generated knowledge base (gitignored)
src/app/globals.css     # design tokens; every visual value lives here
src/components/ui-kit/  # the component kit (import from the barrel only)
src/components/art/     # dither, grain, gradient and halftone fields
src/components/app/     # the product screens — boot, champ select
src/app/ui-kit/         # the gallery
src/app/app/            # the app window
src/lib/ddragon/        # knowledge-base reader (server-side, barrel only)
src/lib/draft/          # deterministic pick scoring
```

## Working here

[`AGENTS.md`](AGENTS.md) is the single source of truth — stack, design system,
compliance limits, conventions and the work loop. There is no `docs/` tree.

Two rules worth knowing before you read it:

1. **No hard-coded design values.** Colors, sizes, radii and durations come from tokens.
2. **Compliance overrides everything.** §5 of `AGENTS.md` lists features that must never
   be built, whatever a task asks for.

## Legal

League Dogy isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot
Games or anyone officially involved in producing or managing Riot Games properties. Riot
Games and all associated properties are trademarks or registered trademarks of Riot Games,
Inc.
