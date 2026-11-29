/** Draft-time types shared by the champ select screen and the pick scorer. */

export const ROLES = ["top", "jungle", "mid", "bot", "support"] as const;

export type Role = (typeof ROLES)[number];

export const ROLE_LABEL: Readonly<Record<Role, string>> = {
  top: "Top",
  jungle: "Jungle",
  mid: "Mid",
  bot: "Bot",
  support: "Support",
};

/** Short label for the 250px window, where "Jungle" does not fit five across. */
export const ROLE_SHORT: Readonly<Record<Role, string>> = {
  top: "Top",
  jungle: "Jg",
  mid: "Mid",
  bot: "Bot",
  support: "Sup",
};

/**
 * The slice of a champion the client needs to draft.
 *
 * Deliberately small — the full knowledge base is megabytes and stays on the
 * server. This is what crosses to the browser.
 */
export interface PickChampion {
  readonly id: string;
  readonly key: number;
  readonly name: string;
  readonly roles: readonly string[];
  readonly rangeType: "ranged" | "melee";
  /** Riot's own 1–10 numbers. Continuous, so they spread the ranking out. */
  readonly difficulty: number;
  readonly defense: number;
}

export interface Suggestion {
  readonly champion: PickChampion;
  /** 0–5, rounded to the nearest half for display. */
  readonly rating: number;
  /** One short line saying what actually drove the score. */
  readonly reason: string;
}
