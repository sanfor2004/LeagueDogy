/**
 * Local Data Dragon knowledge base — the public surface.
 *
 * Server-side only. Import from here, never from a file inside this folder.
 *
 *   import { loadKnowledgeBase, buildLookups, buildContext } from "@/lib/ddragon";
 *
 *   const kb = await loadKnowledgeBase();
 *   const lookups = buildLookups(kb);
 *   const context = buildContext(kb, lookups, { champions: ["Ahri", 64], includeRunes: true });
 *   // context.text -> patch-stamped prompt block for the local model
 */

export type {
  AbilitySlot,
  Champion,
  ChampionAbility,
  ChampionStats,
  Item,
  KnowledgeBase,
  KnowledgeBaseCounts,
  KnowledgeBaseIndex,
  Manifest,
  Rune,
  RuneSlot,
  RuneTree,
  SummonerSpell,
} from "./types";

export {
  clearKnowledgeBaseCache,
  DATA_DIR,
  kbDir,
  KnowledgeBaseMissingError,
  loadCorpus,
  loadCorpusLines,
  loadIndex,
  loadKnowledgeBase,
  readManifest,
  type CorpusName,
} from "./load";

export {
  buildLookups,
  describeInvalid,
  findChampion,
  findItem,
  findRune,
  findSummoner,
  validateRefs,
  type InvalidRef,
  type Lookups,
  type ValidationResult,
} from "./validate";

export {
  buildContext,
  championBlock,
  estimateTokens,
  itemBlock,
  runeBlock,
  summonerBlock,
  type BuiltContext,
  type ContextRequest,
} from "./context";

export {
  checkFreshness,
  fetchLiveVersion,
  type Freshness,
  type FreshnessState,
} from "./freshness";
