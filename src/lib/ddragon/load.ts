/**
 * Reads the local Data Dragon knowledge base off disk.
 *
 * Server-side only — it touches `node:fs`. Never import this from a
 * `"use client"` component.
 *
 * The knowledge base is generated, not committed. Run `npm run ddragon:sync`
 * to create or refresh it.
 */

import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

import type {
  Champion,
  Item,
  KnowledgeBase,
  KnowledgeBaseIndex,
  Manifest,
  RuneTree,
  SummonerSpell,
} from "./types";

export const DATA_DIR = path.join(process.cwd(), "data", "ddragon");
const MANIFEST_PATH = path.join(DATA_DIR, "manifest.json");

/** Thrown when the knowledge base is missing or unreadable. */
export class KnowledgeBaseMissingError extends Error {
  constructor(detail: string) {
    super(`${detail} Run \`npm run ddragon:sync\` to build it.`);
    this.name = "KnowledgeBaseMissingError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function readJson(file: string): Promise<unknown> {
  if (!existsSync(file)) {
    throw new KnowledgeBaseMissingError(`Missing ${path.relative(process.cwd(), file)}.`);
  }
  try {
    return JSON.parse(await readFile(file, "utf8")) as unknown;
  } catch (cause) {
    throw new KnowledgeBaseMissingError(
      `${path.relative(process.cwd(), file)} is not readable JSON (${String(cause)}).`,
    );
  }
}

async function readArray<T>(file: string): Promise<readonly T[]> {
  const value = await readJson(file);
  if (!Array.isArray(value)) {
    throw new KnowledgeBaseMissingError(`${path.relative(process.cwd(), file)} is not an array.`);
  }
  return value as readonly T[];
}

/** The manifest, or `null` when no knowledge base has been synced yet. */
export async function readManifest(): Promise<Manifest | null> {
  if (!existsSync(MANIFEST_PATH)) return null;
  const value = await readJson(MANIFEST_PATH);
  if (!isRecord(value) || typeof value.version !== "string") return null;
  return value as unknown as Manifest;
}

/** Absolute path to the knowledge-base folder for the synced patch. */
export async function kbDir(): Promise<string> {
  const manifest = await readManifest();
  if (manifest === null) {
    throw new KnowledgeBaseMissingError("No Data Dragon manifest found.");
  }
  return path.join(DATA_DIR, manifest.version, "kb");
}

/**
 * The index alone — version, counts and the valid-id lists. Cheap enough to
 * read on every request; use it for staleness checks and id validation.
 */
export async function loadIndex(): Promise<KnowledgeBaseIndex> {
  return (await readJson(path.join(await kbDir(), "index.json"))) as KnowledgeBaseIndex;
}

let cached: KnowledgeBase | null = null;

/**
 * The full knowledge base, memoised for the lifetime of the process.
 *
 * Pass `reload` after a sync to pick up a new patch without a restart.
 */
export async function loadKnowledgeBase(reload = false): Promise<KnowledgeBase> {
  if (cached !== null && !reload) return cached;

  const dir = await kbDir();
  const [index, champions, items, runeTrees, summoners] = await Promise.all([
    readJson(path.join(dir, "index.json")) as Promise<KnowledgeBaseIndex>,
    readArray<Champion>(path.join(dir, "champions.json")),
    readArray<Item>(path.join(dir, "items.json")),
    readArray<RuneTree>(path.join(dir, "runes.json")),
    readArray<SummonerSpell>(path.join(dir, "summoners.json")),
  ]);

  cached = { index, champions, items, runeTrees, summoners };
  return cached;
}

/** Drop the memoised copy. Call after a sync. */
export function clearKnowledgeBaseCache(): void {
  cached = null;
}

/** A pre-built corpus file, ready to drop into a prompt. */
export type CorpusName = "champions" | "items" | "runes" | "summoners";

/** Reads one corpus file as plain text — one entity per line. */
export async function loadCorpus(name: CorpusName): Promise<string> {
  const file = path.join(await kbDir(), "corpus", `${name}.txt`);
  if (!existsSync(file)) {
    throw new KnowledgeBaseMissingError(`Missing corpus file ${name}.txt.`);
  }
  return readFile(file, "utf8");
}

/** Reads one corpus file split into lines, blank lines dropped. */
export async function loadCorpusLines(name: CorpusName): Promise<readonly string[]> {
  return (await loadCorpus(name)).split("\n").filter((line) => line.trim() !== "");
}
