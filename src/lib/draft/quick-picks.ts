/**
 * Quick picks — the deterministic fallback the app always has an answer from.
 *
 * AGENTS.md §5.2.5: the UI never blocks on the model, so there has to be an
 * answer that needs no model at all. This is it.
 *
 * **What this is not.** Data Dragon ships no win rates, pick rates or matchup
 * data, so nothing here is a statistic and none of it should ever be presented
 * as one. Every point of score below comes from a field that genuinely exists
 * in the patch data: the champion's role tags, whether it is ranged or melee,
 * and Riot's own difficulty and defense numbers. That is a sensible starting
 * order, not a tier list, and the copy says so.
 */

import type { Champion } from "@/lib/ddragon";

import { type PickChampion, type Role, ROLE_LABEL, type Suggestion } from "./types";

/** Trims the knowledge base down to what the browser needs. */
export function toPickList(champions: readonly Champion[]): PickChampion[] {
  return champions.map((c) => ({
    id: c.id,
    key: c.key,
    name: c.name,
    roles: c.roles,
    rangeType: c.rangeType,
    difficulty: c.difficulty,
    defense: c.ratings.defense,
  }));
}

/**
 * Which Data Dragon tags actually turn up in each role.
 *
 * `primary` is the tag set the role is built out of; `secondary` is a tag that
 * shows up there often enough to be worth offering as a flex pick.
 */
const ROLE_TAGS: Readonly<Record<Role, { primary: readonly string[]; secondary: readonly string[] }>> = {
  top: { primary: ["Fighter", "Tank"], secondary: ["Mage", "Assassin"] },
  jungle: { primary: ["Fighter", "Assassin", "Tank"], secondary: ["Mage", "Marksman"] },
  mid: { primary: ["Mage", "Assassin"], secondary: ["Fighter", "Marksman"] },
  bot: { primary: ["Marksman"], secondary: ["Mage"] },
  support: { primary: ["Support", "Tank"], secondary: ["Mage", "Fighter"] },
};

/**
 * Weights.
 *
 * Deliberately continuous rather than threshold-based. An earlier cut used
 * step bonuses and every suggestion came back at a flat 5.0 — a list where
 * everything ties tells the player nothing. Riot's 1–10 difficulty and defense
 * numbers vary per champion, so leaning on those spreads the ranking out and
 * keeps the top of the scale rare.
 */
const BASE = 1.6;
const PRIMARY_FIT = 1.4;
const SECONDARY_FIT = 0.5;
/** Data Dragon lists a champion's defining tag first. */
const SPECIALIST = 0.45;
/** 0.40 at difficulty 1, 0 at difficulty 10. */
const EASE_WEIGHT = 0.4;
/** 0.055–0.55 across the defense scale. Only really matters into melee. */
const DEFENSE_WEIGHT = 0.055;
const DEFENSE_DAMPING = 0.4;
const PER_MELEE_ENEMY = 0.175;
const MAX_RANGE_EDGE = 0.7;
const MELEE_INTO_MELEE = 0.25;
const MELEE_CROWD = 3;

const clamp = (n: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, n));

/**
 * Rounds to a tenth — the granularity `Rating` actually renders.
 *
 * An earlier cut rounded to halves and flattened the whole top of the list to
 * one number. The differences below are small, but they are real, and hiding
 * them made five genuinely different picks look identical.
 */
const toTenth = (n: number): number => Math.round(n * 10) / 10;

interface Scored {
  readonly champion: PickChampion;
  readonly raw: number;
  readonly reasons: readonly string[];
}

function score(champion: PickChampion, role: Role, meleeEnemies: number): Scored | null {
  const { primary, secondary } = ROLE_TAGS[role];
  const isPrimary = champion.roles.some((t) => primary.includes(t));
  const isSecondary = champion.roles.some((t) => secondary.includes(t));

  // Off-role champions are left out rather than ranked last — a bot-lane list
  // with Malphite at the bottom is noise, not information.
  if (!isPrimary && !isSecondary) return null;

  let raw = BASE + (isPrimary ? PRIMARY_FIT : SECONDARY_FIT);

  const specialist = isPrimary && champion.roles[0] !== undefined && primary.includes(champion.roles[0]);
  if (specialist) raw += SPECIALIST;

  // Easier champions rank a little higher, sliding smoothly across Riot's scale
  // rather than snapping at a cutoff.
  raw += EASE_WEIGHT * (1 - (champion.difficulty - 1) / 9);

  // Durability counts for more when the enemy board wants to walk at you.
  const crowded = meleeEnemies >= MELEE_CROWD;
  raw += DEFENSE_WEIGHT * champion.defense * (crowded ? 1 : DEFENSE_DAMPING);

  const ranged = champion.rangeType === "ranged";
  const rangeEdge = ranged ? Math.min(MAX_RANGE_EDGE, PER_MELEE_ENEMY * meleeEnemies) : 0;
  raw += rangeEdge;
  if (!ranged && crowded) raw -= MELEE_INTO_MELEE;

  return {
    champion,
    raw: clamp(raw, 0.5, 5),
    reasons: reasonCandidates({
      champion,
      role,
      meleeEnemies,
      isPrimary,
      rangeEdge,
      primaryTags: primary,
    }),
  };
}

const TAG_PHRASE: Readonly<Record<string, string>> = {
  Tank: "Front-lines for the team.",
  Assassin: "Punishes a squishy board.",
  Marksman: "Scales with items.",
  Mage: "Range and wave control.",
  Support: "Keeps the carry alive.",
  Fighter: "Holds the side lane.",
};

/**
 * Every line that is true of this champion here, most informative first.
 *
 * A list rather than a single string so the caller can avoid printing the same
 * sentence five times — see `quickPicks`. Each candidate has to stand on its
 * own as accurate; picking a later one is a readability choice, never a
 * different claim. Voice per AGENTS.md §4.6 — short, sentence case, no
 * exclamation marks.
 */
/** Riot rates 17 champions at 8+ defense. Below that, "tanky" overstates it. */
const TANKY = 8;
const VERY_TANKY = 9;

function reasonCandidates(input: {
  champion: PickChampion;
  role: Role;
  meleeEnemies: number;
  isPrimary: boolean;
  rangeEdge: number;
  primaryTags: readonly string[];
}): string[] {
  const { champion, role, meleeEnemies, isPrimary, rangeEdge, primaryTags } = input;
  const roleLabel = ROLE_LABEL[role].toLowerCase();
  const out: string[] = [];

  // What the enemy board did to the score comes first — it is the only part
  // that responds to what the player just told us.
  if (rangeEdge > 0 && meleeEnemies >= 2) out.push(`Safe into ${meleeEnemies} melee.`);
  if (meleeEnemies >= MELEE_CROWD && champion.defense >= TANKY) {
    out.push("Tanky enough for that board.");
  }
  if (champion.difficulty >= 8) out.push("Strong, but a high skill floor.");

  // Then what the champion is *here*. Describe it by the tag that actually got
  // it into this role — Thresh in top is a tank, not a support.
  if (!isPrimary) out.push(`Flexes into ${roleLabel}.`);
  const relevant = champion.roles.find((t) => primaryTags.includes(t)) ?? champion.roles[0];
  if (relevant !== undefined && TAG_PHRASE[relevant] !== undefined) out.push(TAG_PHRASE[relevant]);

  // Then its own numbers, which break ties between same-tag champions.
  if (champion.difficulty <= 2) out.push("Easy to pilot.");
  if (champion.defense >= VERY_TANKY) out.push("Hard to kill.");
  if (champion.rangeType === "ranged") out.push("Safe from range.");

  out.push(`Standard ${roleLabel} pick.`);
  return out;
}

export interface QuickPickRequest {
  readonly champions: readonly PickChampion[];
  readonly role: Role;
  /** Champion ids already taken by the enemy team. */
  readonly enemyIds: readonly string[];
  /** How many suggestions to return, including the top pick. Default 5. */
  readonly limit?: number;
}

/**
 * Ranks champions for a role against the enemies already on the board.
 *
 * Pure and deterministic — the same request always returns the same list, which
 * is what makes it a usable fallback when the model is not there.
 */
export function quickPicks(request: QuickPickRequest): Suggestion[] {
  const { champions, role, enemyIds, limit = 5 } = request;

  const taken = new Set(enemyIds);
  const enemies = champions.filter((c) => taken.has(c.id));
  const meleeEnemies = enemies.filter((c) => c.rangeType === "melee").length;

  const ranked = champions
    .filter((c) => !taken.has(c.id))
    .map((c) => score(c, role, meleeEnemies))
    .filter((s): s is Scored => s !== null)
    .sort(
      (a, b) =>
        b.raw - a.raw ||
        a.champion.difficulty - b.champion.difficulty ||
        a.champion.name.localeCompare(b.champion.name),
    )
    .slice(0, limit);

  // Give each row a line no earlier row has used. Every candidate is true of
  // that champion, so this only changes which true thing gets said.
  const used = new Set<string>();
  const out: Suggestion[] = [];
  for (const s of ranked) {
    const reason = s.reasons.find((r) => !used.has(r)) ?? s.reasons[0] ?? "";
    used.add(reason);
    out.push({ champion: s.champion, rating: toTenth(s.raw), reason });
  }
  return out;
}

/** Case- and punctuation-insensitive name search, for the enemy picker. */
export function searchChampions(
  champions: readonly PickChampion[],
  query: string,
  limit = 6,
): PickChampion[] {
  const q = query.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (q === "") return [];

  const normalised = champions.map((c) => ({
    champion: c,
    name: c.name.toLowerCase().replace(/[^a-z0-9]/g, ""),
  }));

  return normalised
    .filter((n) => n.name.includes(q))
    // Prefix matches first, then shortest name, so "ka" surfaces Kayn before Rakan.
    .sort(
      (a, b) =>
        Number(b.name.startsWith(q)) - Number(a.name.startsWith(q)) ||
        a.name.length - b.name.length ||
        a.name.localeCompare(b.name),
    )
    .slice(0, limit)
    .map((n) => n.champion);
}
