/**
 * Builds prompt context out of the local knowledge base.
 *
 * The point of the distilled corpus is that a local model can be handed exactly
 * the champions and items a decision touches, rather than the whole patch. These
 * helpers assemble that slice and keep it inside a token budget.
 */

import type { Champion, Item, KnowledgeBase, Rune, SummonerSpell } from "./types";
import { findChampion, findItem, type Lookups } from "./validate";

/** Rough token estimate — ~4 characters per token is close enough to budget on. */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

export function championBlock(c: Champion): string {
  const abilities = [
    `  Passive - ${c.passive.name}: ${c.passive.text}`,
    ...c.abilities.map((a) => {
      const cost = a.cost && a.cost !== "0" ? `, cost ${a.cost} ${a.costType || c.resource}` : "";
      return `  ${a.slot} - ${a.name} (cd ${a.cooldown}${cost}, range ${a.range}): ${a.text}`;
    }),
  ].join("\n");

  return [
    `${c.name} - ${c.title}`,
    `  id ${c.id} | key ${c.key} | ${c.roles.join("/")} | ${c.rangeType} | ${c.resource} | difficulty ${c.difficulty}/10`,
    `  base: ${c.stats.hp} hp, ${c.stats.ad} ad, ${c.stats.armor} armor, ${c.stats.mr} mr, ${c.stats.moveSpeed} ms, ${c.stats.attackRange} range`,
    abilities,
  ].join("\n");
}

export function itemBlock(i: Item): string {
  const stats = Object.entries(i.stats)
    .map(([k, v]) => `${k} ${v}`)
    .join(", ");
  return [
    `${i.name} (id ${i.id}) - ${i.gold.total}g`,
    stats ? `  stats: ${stats}` : null,
    `  ${i.text}`,
    i.from.length > 0 ? `  builds from: ${i.from.join(", ")}` : null,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
}

export function runeBlock(r: Rune, treeName: string): string {
  return `${r.name} (id ${r.id}, ${treeName}): ${r.short}`;
}

export function summonerBlock(s: SummonerSpell): string {
  return `${s.name} (key ${s.key}, cd ${s.cooldown}s): ${s.text}`;
}

export interface ContextRequest {
  /** Champions to describe in full — ids, keys or display names. */
  readonly champions?: readonly (string | number)[];
  /** Items to describe in full. */
  readonly items?: readonly number[];
  /** Include the whole rune tree listing (short descriptions only). */
  readonly includeRunes?: boolean;
  /** Include Summoner's Rift summoner spells. */
  readonly includeSummoners?: boolean;
  /** Stop adding sections once the estimate passes this. Default 6000. */
  readonly tokenBudget?: number;
}

export interface BuiltContext {
  readonly text: string;
  readonly estimatedTokens: number;
  /** Sections dropped because the budget ran out. */
  readonly truncated: readonly string[];
  /** Requested refs that are not in the knowledge base. */
  readonly unresolved: readonly (string | number)[];
  readonly patch: string;
}

/**
 * Assembles a patch-stamped context block.
 *
 * Sections are added in priority order — champions, then items, then runes,
 * then summoners — and the first one that would blow the budget stops the
 * build. What was dropped is reported rather than silently lost.
 */
export function buildContext(kb: KnowledgeBase, lookups: Lookups, request: ContextRequest): BuiltContext {
  const budget = request.tokenBudget ?? 6000;
  const unresolved: (string | number)[] = [];
  const truncated: string[] = [];
  const sections: string[] = [`# League of Legends patch ${kb.index.version} (Data Dragon, ${kb.index.locale})`];

  let used = estimateTokens(sections[0]);

  const push = (label: string, body: string): void => {
    if (body === "") return;
    const block = `\n## ${label}\n${body}`;
    const cost = estimateTokens(block);
    if (used + cost > budget) {
      truncated.push(label);
      return;
    }
    sections.push(block);
    used += cost;
  };

  const champions = (request.champions ?? [])
    .map((ref) => {
      const found = findChampion(lookups, ref);
      if (found === undefined) unresolved.push(ref);
      return found;
    })
    .filter((c): c is Champion => c !== undefined);

  if (champions.length > 0) {
    push("Champions", champions.map(championBlock).join("\n\n"));
  }

  const items = (request.items ?? [])
    .map((id) => {
      const found = findItem(lookups, id);
      if (found === undefined) unresolved.push(id);
      return found;
    })
    .filter((i): i is Item => i !== undefined);

  if (items.length > 0) {
    push("Items", items.map(itemBlock).join("\n\n"));
  }

  if (request.includeRunes === true) {
    const lines = kb.runeTrees.flatMap((tree) =>
      tree.slots.flatMap((slot) => slot.runes.map((r) => runeBlock(r, `${tree.name} ${slot.type}`))),
    );
    push("Runes", lines.join("\n"));
  }

  if (request.includeSummoners === true) {
    const lines = kb.summoners.filter((s) => s.onSummonersRift).map(summonerBlock);
    push("Summoner spells", lines.join("\n"));
  }

  const text = sections.join("\n");
  return {
    text,
    estimatedTokens: estimateTokens(text),
    truncated,
    unresolved,
    patch: kb.index.version,
  };
}
