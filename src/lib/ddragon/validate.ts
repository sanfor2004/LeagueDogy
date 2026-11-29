/**
 * Id validation and lookup against the local knowledge base.
 *
 * AGENTS.md 5.2.4: model output is untrusted. Every champion, item, rune and
 * summoner-spell id a model emits is checked here before anything acts on it.
 */

import type { Champion, Item, KnowledgeBase, Rune, RuneTree, SummonerSpell } from "./types";

export interface Lookups {
  readonly championById: ReadonlyMap<string, Champion>;
  readonly championByKey: ReadonlyMap<number, Champion>;
  readonly championByName: ReadonlyMap<string, Champion>;
  readonly itemById: ReadonlyMap<number, Item>;
  readonly runeById: ReadonlyMap<number, Rune>;
  readonly runeTreeById: ReadonlyMap<number, RuneTree>;
  readonly summonerByKey: ReadonlyMap<number, SummonerSpell>;
}

const normalise = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Builds every lookup index in one pass. Memoise it per knowledge base. */
export function buildLookups(kb: KnowledgeBase): Lookups {
  const championById = new Map<string, Champion>();
  const championByKey = new Map<number, Champion>();
  const championByName = new Map<string, Champion>();
  for (const c of kb.champions) {
    championById.set(c.id, c);
    championByKey.set(c.key, c);
    championByName.set(normalise(c.name), c);
    championByName.set(normalise(c.id), c);
  }

  const itemById = new Map<number, Item>(kb.items.map((i) => [i.id, i]));

  const runeById = new Map<number, Rune>();
  const runeTreeById = new Map<number, RuneTree>();
  for (const tree of kb.runeTrees) {
    runeTreeById.set(tree.id, tree);
    for (const slot of tree.slots) {
      for (const r of slot.runes) runeById.set(r.id, r);
    }
  }

  const summonerByKey = new Map<number, SummonerSpell>(kb.summoners.map((s) => [s.key, s]));

  return { championById, championByKey, championByName, itemById, runeById, runeTreeById, summonerByKey };
}

/** Resolves a champion by string id, numeric key, or display name. */
export function findChampion(lookups: Lookups, ref: string | number): Champion | undefined {
  if (typeof ref === "number") return lookups.championByKey.get(ref);
  const direct = lookups.championById.get(ref);
  if (direct !== undefined) return direct;
  const asKey = Number(ref);
  if (Number.isInteger(asKey) && ref.trim() !== "") {
    const byKey = lookups.championByKey.get(asKey);
    if (byKey !== undefined) return byKey;
  }
  return lookups.championByName.get(normalise(ref));
}

export function findItem(lookups: Lookups, id: number): Item | undefined {
  return lookups.itemById.get(id);
}

export function findRune(lookups: Lookups, id: number): Rune | undefined {
  return lookups.runeById.get(id);
}

export function findSummoner(lookups: Lookups, key: number): SummonerSpell | undefined {
  return lookups.summonerByKey.get(key);
}

/** One rejected id, with enough context to write a useful log line. */
export interface InvalidRef {
  readonly kind: "champion" | "item" | "rune" | "runeTree" | "summoner";
  readonly value: string | number;
}

export interface ValidationResult {
  readonly ok: boolean;
  readonly invalid: readonly InvalidRef[];
}

/**
 * Checks a batch of ids in one call — the shape a model response comes in.
 *
 * Returns every offending id rather than the first, so a repair retry can be
 * told exactly what to fix.
 */
export function validateRefs(
  lookups: Lookups,
  refs: {
    readonly champions?: readonly (string | number)[];
    readonly items?: readonly number[];
    readonly runes?: readonly number[];
    readonly runeTrees?: readonly number[];
    readonly summoners?: readonly number[];
  },
): ValidationResult {
  const invalid: InvalidRef[] = [];

  for (const value of refs.champions ?? []) {
    if (findChampion(lookups, value) === undefined) invalid.push({ kind: "champion", value });
  }
  for (const value of refs.items ?? []) {
    if (!lookups.itemById.has(value)) invalid.push({ kind: "item", value });
  }
  for (const value of refs.runes ?? []) {
    if (!lookups.runeById.has(value)) invalid.push({ kind: "rune", value });
  }
  for (const value of refs.runeTrees ?? []) {
    if (!lookups.runeTreeById.has(value)) invalid.push({ kind: "runeTree", value });
  }
  for (const value of refs.summoners ?? []) {
    if (!lookups.summonerByKey.has(value)) invalid.push({ kind: "summoner", value });
  }

  return { ok: invalid.length === 0, invalid };
}

/** A one-line, model-readable summary of what was rejected. */
export function describeInvalid(result: ValidationResult): string {
  if (result.ok) return "all ids valid";
  return result.invalid.map((r) => `unknown ${r.kind} "${r.value}"`).join("; ");
}
