/**
 * Patch freshness — is the local knowledge base still the live patch?
 *
 * Riot's static-data CDN is the only host contacted, which AGENTS.md 5.2.3
 * allows. The check is advisory: it never blocks the app, and a failed check
 * reports `unknown` rather than throwing.
 */

import { readManifest } from "./load";

const VERSIONS_URL = "https://ddragon.leagueoflegends.com/api/versions.json";
const TIMEOUT_MS = 8_000;

export type FreshnessState = "current" | "stale" | "missing" | "unknown";

export interface Freshness {
  readonly state: FreshnessState;
  /** Patch on disk, or `null` when nothing is synced. */
  readonly local: string | null;
  /** Live patch, or `null` when the CDN could not be reached. */
  readonly live: string | null;
  /** Short, user-facing line. Follows the voice rules in AGENTS.md 4.6. */
  readonly message: string;
  readonly checkedAt: string;
}

/** Fetches the live patch number, or `null` if the CDN is unreachable. */
export async function fetchLiveVersion(): Promise<string | null> {
  try {
    const res = await fetch(VERSIONS_URL, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const versions: unknown = await res.json();
    if (!Array.isArray(versions) || typeof versions[0] !== "string") return null;
    return versions[0];
  } catch {
    return null;
  }
}

/**
 * Compares the synced patch against the live one.
 *
 * Never throws — an offline machine gets `unknown` and keeps its local data.
 */
export async function checkFreshness(): Promise<Freshness> {
  const checkedAt = new Date().toISOString();
  const manifest = await readManifest();
  const local = manifest?.version ?? null;

  if (local === null) {
    return {
      state: "missing",
      local: null,
      live: null,
      message: "No patch data yet. Fetching it now.",
      checkedAt,
    };
  }

  const live = await fetchLiveVersion();

  if (live === null) {
    return {
      state: "unknown",
      local,
      live: null,
      message: `Offline — working from patch ${local}.`,
      checkedAt,
    };
  }

  if (live === local) {
    return { state: "current", local, live, message: `Patch ${local} — up to date.`, checkedAt };
  }

  return {
    state: "stale",
    local,
    live,
    message: `Patch ${live} is out. Local data is still on ${local}.`,
    checkedAt,
  };
}
