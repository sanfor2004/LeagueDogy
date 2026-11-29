/**
 * Shapes of the distilled Data Dragon knowledge base written by
 * `scripts/ddragon-sync.mjs` into `data/ddragon/<version>/kb/`.
 *
 * These mirror the script's output exactly. If the script's distillation
 * changes, change these with it.
 */

export type AbilitySlot = "Q" | "W" | "E" | "R";

export interface ChampionStats {
  readonly hp: number;
  readonly hpPerLevel: number;
  readonly mp: number;
  readonly mpPerLevel: number;
  readonly armor: number;
  readonly armorPerLevel: number;
  readonly mr: number;
  readonly mrPerLevel: number;
  readonly ad: number;
  readonly adPerLevel: number;
  readonly attackSpeed: number;
  readonly attackSpeedPerLevel: number;
  readonly attackRange: number;
  readonly moveSpeed: number;
}

export interface ChampionAbility {
  readonly slot: AbilitySlot | string;
  readonly id: string;
  readonly name: string;
  readonly text: string;
  /** Burn strings, e.g. `"7"` or `"18/16/14/12/10"`. */
  readonly cooldown: string;
  readonly cost: string;
  readonly costType: string;
  readonly range: string;
  readonly maxRank: number;
}

export interface Champion {
  /** Data Dragon string id, e.g. `"Ahri"`. */
  readonly id: string;
  /** Riot numeric key, e.g. `103` — what the League Client speaks. */
  readonly key: number;
  readonly name: string;
  readonly title: string;
  readonly roles: readonly string[];
  readonly resource: string;
  readonly difficulty: number;
  readonly ratings: { readonly attack: number; readonly defense: number; readonly magic: number };
  readonly rangeType: "ranged" | "melee";
  readonly stats: ChampionStats;
  readonly passive: { readonly name: string; readonly text: string };
  readonly abilities: readonly ChampionAbility[];
  readonly blurb: string;
  readonly allyTips: readonly string[];
  readonly enemyTips: readonly string[];
}

export interface Item {
  readonly id: number;
  readonly name: string;
  readonly tier: number;
  readonly purchasable: boolean;
  readonly gold: { readonly base: number; readonly total: number; readonly sell: number };
  readonly tags: readonly string[];
  readonly stats: Readonly<Record<string, number>>;
  readonly text: string;
  readonly summary: string;
  readonly from: readonly number[];
  readonly into: readonly number[];
  readonly maps: readonly number[];
  readonly onSummonersRift: boolean;
}

export interface Rune {
  readonly id: number;
  readonly key: string;
  readonly name: string;
  readonly short: string;
  readonly text: string;
}

export interface RuneSlot {
  readonly index: number;
  readonly type: "keystone" | "minor";
  readonly runes: readonly Rune[];
}

export interface RuneTree {
  readonly id: number;
  readonly key: string;
  readonly name: string;
  readonly slots: readonly RuneSlot[];
}

export interface SummonerSpell {
  readonly id: string;
  readonly key: number;
  readonly name: string;
  readonly text: string;
  readonly cooldown: string;
  readonly range: string;
  readonly unlockLevel: number;
  readonly modes: readonly string[];
  readonly onSummonersRift: boolean;
}

export interface KnowledgeBaseCounts {
  readonly champions: number;
  readonly items: number;
  readonly itemsOnSummonersRift: number;
  readonly runeTrees: number;
  readonly runes: number;
  readonly summoners: number;
}

export interface KnowledgeBaseIndex {
  readonly version: string;
  readonly locale: string;
  readonly generatedAt: string;
  readonly counts: KnowledgeBaseCounts;
  readonly validIds: {
    readonly championIds: readonly string[];
    readonly championKeys: readonly number[];
    readonly itemIds: readonly number[];
    readonly runeTreeIds: readonly number[];
    readonly runeIds: readonly number[];
    readonly summonerKeys: readonly number[];
  };
}

export interface Manifest {
  readonly version: string;
  readonly locale: string;
  readonly fetchedAt: string;
  readonly source: string;
  readonly counts: KnowledgeBaseCounts;
  readonly paths: { readonly raw: string; readonly kb: string };
}

export interface KnowledgeBase {
  readonly index: KnowledgeBaseIndex;
  readonly champions: readonly Champion[];
  readonly items: readonly Item[];
  readonly runeTrees: readonly RuneTree[];
  readonly summoners: readonly SummonerSpell[];
}
