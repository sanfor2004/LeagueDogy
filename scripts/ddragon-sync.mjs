#!/usr/bin/env node
/**
 * Data Dragon sync - keeps the local knowledge base pinned to the live patch.
 *
 * Riot's static-data CDN is the only network host touched here, which is what
 * AGENTS.md 5.2.3 allows. Nothing is uploaded and no player data is involved.
 *
 *   node scripts/ddragon-sync.mjs                    sync if the local copy is stale
 *   node scripts/ddragon-sync.mjs --check            report staleness, download nothing
 *   node scripts/ddragon-sync.mjs --force            re-download even if current
 *   node scripts/ddragon-sync.mjs --version 16.18.1  pin a patch
 *   node scripts/ddragon-sync.mjs --locale fr_FR     pin a locale
 *   node scripts/ddragon-sync.mjs --no-prune         keep older patch folders
 *   node scripts/ddragon-sync.mjs --soft             never exit non-zero (pipeline hooks)
 *
 * Exit codes: 0 done / up to date - 3 stale (--check only) - 1 failed.
 */

import { mkdir, readFile, writeFile, rm, readdir, rename } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA_DIR = path.join(ROOT, "data", "ddragon");
const MANIFEST = path.join(DATA_DIR, "manifest.json");

const HOST = "https://ddragon.leagueoflegends.com";
const TIMEOUT_MS = 60_000;
const RETRIES = 3;

/* -- cli ---------------------------------------------------------------- */

function parseArgs(argv) {
  const flags = {
    check: false,
    force: false,
    prune: true,
    soft: false,
    locale: "en_US",
    version: null,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--check") flags.check = true;
    else if (a === "--force") flags.force = true;
    else if (a === "--no-prune") flags.prune = false;
    else if (a === "--soft") flags.soft = true;
    else if (a === "--locale") flags.locale = argv[++i];
    else if (a === "--version") flags.version = argv[++i];
    else if (a === "--help" || a === "-h") flags.help = true;
    else throw new Error(`unknown argument: ${a}`);
  }
  if (!flags.locale || !/^[a-z]{2}_[A-Z]{2}$/.test(flags.locale)) {
    throw new Error(`invalid locale: ${flags.locale}`);
  }
  if (flags.version !== null && !/^\d+\.\d+\.\d+$/.test(flags.version)) {
    throw new Error(`invalid version: ${flags.version}`);
  }
  return flags;
}

const log = (...m) => console.log(...m);
const warn = (...m) => console.warn(...m);

/* -- fetching ----------------------------------------------------------- */

async function getJson(url) {
  let lastError;
  for (let attempt = 1; attempt <= RETRIES; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return await res.json();
    } catch (err) {
      lastError = err;
      if (attempt < RETRIES) {
        const backoff = 500 * 2 ** (attempt - 1);
        warn(`  retry ${attempt}/${RETRIES - 1} in ${backoff}ms - ${err.message}`);
        await new Promise((r) => setTimeout(r, backoff));
      }
    }
  }
  throw lastError;
}

/* -- text cleaning ------------------------------------------------------ */

/** Data Dragon prose is HTML with Riot's own tags. Flatten it to plain text. */
function clean(html) {
  if (typeof html !== "string") return "";
  return html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(li|p|div)>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/\{\{[^}]*\}\}/g, "?")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Item descriptions repeat the stat block as prose, which we already emit as
 * structured `stats`. Drop it, and keep Riot's active/passive labelling, which
 * plain tag-stripping would otherwise run together into one sentence.
 */
function cleanItemText(html) {
  if (typeof html !== "string") return "";
  return clean(
    html
      .replace(/<stats>[\s\S]*?<\/stats>/gi, " ")
      // A heading is an <active>/<passive> tag followed by a line break. The
      // same tags also appear inline as bare references to a named effect
      // ("Takedowns grant <passive>Glory</passive>") — those stay plain text.
      .replace(
        /<(active|passive)>([\s\S]*?)<\/\1>\s*<br\s*\/?>/gi,
        (_, tag, label) => ` ${tag.toLowerCase() === "active" ? "Active" : "Passive"}: ${label} - `,
      )
      .replace(/<(active|passive)>([\s\S]*?)<\/\1>/gi, "$2"),
  )
    .replace(/\s*-\s*$/, "")
    .trim();
}

/**
 * Short labels such as `costType` are usually a bare `{{ template }}` that only
 * the game client can resolve ("{{ abilityresourcename }}"). A "?" is worse than
 * nothing in a prompt, so drop the placeholder and let the caller fall back to
 * the champion's resource.
 */
function cleanLabel(html) {
  return clean(html)
    .replace(/\s*\(\s*\?\s*\)/g, "")
    .replace(/\?/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const round = (n) => (typeof n === "number" ? Math.round(n * 1000) / 1000 : n);

/* -- distillation ------------------------------------------------------- */

const ABILITY_SLOTS = ["Q", "W", "E", "R"];

function buildChampions(championFull) {
  return Object.values(championFull.data)
    .map((c) => ({
      id: c.id,
      key: Number(c.key),
      name: c.name,
      title: c.title,
      roles: c.tags ?? [],
      resource: c.partype,
      difficulty: c.info.difficulty,
      ratings: { attack: c.info.attack, defense: c.info.defense, magic: c.info.magic },
      rangeType: c.stats.attackrange >= 300 ? "ranged" : "melee",
      stats: {
        hp: round(c.stats.hp),
        hpPerLevel: round(c.stats.hpperlevel),
        mp: round(c.stats.mp),
        mpPerLevel: round(c.stats.mpperlevel),
        armor: round(c.stats.armor),
        armorPerLevel: round(c.stats.armorperlevel),
        mr: round(c.stats.spellblock),
        mrPerLevel: round(c.stats.spellblockperlevel),
        ad: round(c.stats.attackdamage),
        adPerLevel: round(c.stats.attackdamageperlevel),
        attackSpeed: round(c.stats.attackspeed),
        attackSpeedPerLevel: round(c.stats.attackspeedperlevel),
        attackRange: round(c.stats.attackrange),
        moveSpeed: round(c.stats.movespeed),
      },
      passive: { name: c.passive.name, text: clean(c.passive.description) },
      abilities: c.spells.map((s, i) => ({
        slot: ABILITY_SLOTS[i] ?? String(i),
        id: s.id,
        name: s.name,
        text: clean(s.description),
        cooldown: s.cooldownBurn,
        cost: s.costBurn,
        costType: cleanLabel(s.costType),
        range: s.rangeBurn,
        maxRank: s.maxrank,
      })),
      blurb: clean(c.blurb),
      allyTips: (c.allytips ?? []).map(clean).filter(Boolean),
      enemyTips: (c.enemytips ?? []).map(clean).filter(Boolean),
    }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

const SR_MAP = "11";

function buildItems(itemJson) {
  const raw = itemJson.data;

  // `into` is not reliably present upstream - derive it from every item's `from`.
  const into = new Map();
  for (const [id, v] of Object.entries(raw)) {
    for (const parent of v.from ?? []) {
      if (!into.has(parent)) into.set(parent, new Set());
      into.get(parent).add(id);
    }
  }

  return Object.entries(raw)
    .map(([id, v]) => ({
      id: Number(id),
      name: v.name,
      tier: v.depth ?? 1,
      purchasable: v.gold?.purchasable ?? false,
      gold: { base: v.gold?.base ?? 0, total: v.gold?.total ?? 0, sell: v.gold?.sell ?? 0 },
      tags: v.tags ?? [],
      stats: Object.fromEntries(
        Object.entries(v.stats ?? {})
          .filter(([, n]) => n !== 0)
          .map(([k, n]) => [k, round(n)]),
      ),
      text: cleanItemText(v.description),
      summary: clean(v.plaintext),
      from: (v.from ?? []).map(Number),
      into: [...(into.get(id) ?? [])].map(Number).sort((a, b) => a - b),
      maps: Object.entries(v.maps ?? {})
        .filter(([, ok]) => ok)
        .map(([m]) => Number(m)),
      onSummonersRift: Boolean(v.maps?.[SR_MAP]),
    }))
    .sort((a, b) => a.id - b.id);
}

function buildRunes(runesReforged) {
  return runesReforged.map((tree) => ({
    id: tree.id,
    key: tree.key,
    name: tree.name,
    slots: tree.slots.map((slot, i) => ({
      index: i,
      type: i === 0 ? "keystone" : "minor",
      runes: slot.runes.map((r) => ({
        id: r.id,
        key: r.key,
        name: r.name,
        short: clean(r.shortDesc),
        text: clean(r.longDesc),
      })),
    })),
  }));
}

function buildSummoners(summonerJson) {
  return Object.values(summonerJson.data)
    .map((s) => ({
      id: s.id,
      key: Number(s.key),
      name: s.name,
      text: clean(s.description),
      cooldown: s.cooldownBurn,
      range: s.rangeBurn,
      unlockLevel: s.summonerLevel,
      modes: s.modes ?? [],
      onSummonersRift: (s.modes ?? []).includes("CLASSIC"),
    }))
    .sort((a, b) => a.key - b.key);
}

/* -- corpus: one line per entity, for prompt injection / embedding ------ */

function championLines(champions) {
  return champions.map((c) => {
    const abilities = [
      `Passive ${c.passive.name}: ${c.passive.text}`,
      ...c.abilities.map((a) => {
        const cost = a.cost && a.cost !== "0" ? `, cost ${a.cost}` : "";
        const range = a.range ? `, range ${a.range}` : "";
        return `${a.slot} ${a.name} [cd ${a.cooldown}${cost}${range}]: ${a.text}`;
      }),
    ].join(" | ");
    return (
      `${c.name} (${c.id}, key ${c.key}) - ${c.title}. ` +
      `${c.roles.join("/")}, ${c.rangeType}, ${c.resource}, difficulty ${c.difficulty}/10. ${abilities}`
    );
  });
}

function itemLines(items) {
  return items
    .filter((i) => i.purchasable && i.onSummonersRift && i.gold.total > 0)
    .map((i) => {
      const stats = Object.entries(i.stats)
        .map(([k, v]) => `${k} ${v}`)
        .join(", ");
      // Join only the parts that exist — a stat-stick with no effect text must
      // not leave a gap in the line.
      return [
        `${i.name} (id ${i.id}) - ${i.gold.total}g, tier ${i.tier}, tags ${i.tags.join("/") || "none"}.`,
        stats ? `Stats: ${stats}.` : "",
        i.text,
        i.from.length ? `Builds from ${i.from.join("+")}.` : "",
      ]
        .filter((part) => part !== "")
        .join(" ");
    });
}

function runeLines(trees) {
  const out = [];
  for (const tree of trees) {
    for (const slot of tree.slots) {
      for (const r of slot.runes) {
        out.push(`${r.name} (id ${r.id}, ${tree.name} ${slot.type}, row ${slot.index}) - ${r.short}`);
      }
    }
  }
  return out;
}

function summonerLines(summoners) {
  return summoners
    .filter((s) => s.onSummonersRift)
    .map(
      (s) =>
        `${s.name} (key ${s.key}) - cd ${s.cooldown}s, range ${s.range}, ` +
        `unlocks at level ${s.unlockLevel}. ${s.text}`,
    );
}

/* -- io ----------------------------------------------------------------- */

async function writeJson(file, value) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

async function writeText(file, lines) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, `${lines.join("\n")}\n`, "utf8");
}

/**
 * Replaces `target` with `stage`.
 *
 * On Windows a directory cannot be removed while any process has it open — a
 * shell sitting in it, an editor, a virus scanner mid-read. Those locks clear
 * on their own, so retry before giving up, and keep the old copy reachable
 * under a sidelined name if the final delete is what failed.
 */
async function swapIn(stage, target) {
  const attempts = 5;
  const retriable = new Set(["EBUSY", "EPERM", "ENOTEMPTY", "EACCES"]);
  const sidelined = `${target}.old-${process.pid}`;

  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      if (existsSync(target)) await rename(target, sidelined);
      await mkdir(path.dirname(target), { recursive: true });
      await rename(stage, target);
      await rm(sidelined, { recursive: true, force: true }).catch(() => {
        warn(`  note: could not delete ${path.basename(sidelined)} — remove it by hand later`);
      });
      return;
    } catch (err) {
      if (!retriable.has(err.code) || attempt === attempts) {
        await rm(stage, { recursive: true, force: true }).catch(() => {});
        if (existsSync(sidelined) && !existsSync(target)) await rename(sidelined, target).catch(() => {});
        throw new Error(
          `could not replace ${path.relative(ROOT, target)} (${err.code ?? err.message}). ` +
            "Close anything using that folder — a shell sitting in it, an editor, the dev server — and re-run.",
        );
      }
      const backoff = 300 * attempt;
      warn(`  ${err.code} swapping in the new patch — retry ${attempt}/${attempts - 1} in ${backoff}ms`);
      await new Promise((r) => setTimeout(r, backoff));
    }
  }
}

async function readManifest() {
  if (!existsSync(MANIFEST)) return null;
  try {
    return JSON.parse(await readFile(MANIFEST, "utf8"));
  } catch {
    warn("  local manifest is unreadable - treating the knowledge base as absent");
    return null;
  }
}

async function resolveLatest() {
  const versions = await getJson(`${HOST}/api/versions.json`);
  if (!Array.isArray(versions) || versions.length === 0) {
    throw new Error("versions.json returned no versions");
  }
  return versions[0];
}

/* -- main --------------------------------------------------------------- */

async function main() {
  let flags;
  try {
    flags = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`ddragon-sync: ${err.message}`);
    process.exit(1);
  }

  if (flags.help) {
    const source = await readFile(fileURLToPath(import.meta.url), "utf8");
    const banner = source.slice(source.indexOf("/**") + 3, source.indexOf("*/"));
    log(
      banner
        .split("\n")
        .map((line) => line.replace(/^\s*\* ?/, ""))
        .join("\n")
        .trim(),
    );
    return;
  }

  const manifest = await readManifest();
  const localVersion = manifest?.version ?? null;
  const localLocale = manifest?.locale ?? null;
  const localIntact =
    typeof localVersion === "string" && existsSync(path.join(DATA_DIR, localVersion, "kb", "index.json"));

  log(`Local:  ${localIntact ? `${localVersion} (${localLocale})` : "none"}`);

  let target;
  try {
    target = flags.version ?? (await resolveLatest());
  } catch (err) {
    // Local-first: an offline machine with good data on disk is not a failure.
    if (localIntact && !flags.check) {
      warn(`Live:   unreachable (${err.message})`);
      warn(`Staying on the local copy - ${localVersion}. Re-run when the network is back.`);
      return;
    }
    const note = `ddragon-sync: cannot reach Riot's CDN - ${err.message}`;
    if (flags.soft) {
      console.warn(`${note} - skipping.`);
      process.exit(0);
    }
    console.error(note);
    process.exit(1);
  }

  log(`Live:   ${target}${flags.version ? " (pinned)" : ""}`);

  const current = localIntact && localVersion === target && localLocale === flags.locale;

  if (flags.check) {
    if (current) {
      log("Status: up to date.");
      return;
    }
    log(`Status: STALE - run \`npm run ddragon:sync\` to fetch ${target} (${flags.locale}).`);
    process.exit(3);
  }

  if (current && !flags.force) {
    log("Status: up to date - nothing to do.");
    return;
  }

  log(`\nFetching ${target} (${flags.locale})...`);
  const base = `${HOST}/cdn/${target}/data/${flags.locale}`;

  const [championFull, itemJson, runesReforged, summonerJson] = await Promise.all([
    getJson(`${base}/championFull.json`).then((r) => (log("  ok championFull.json"), r)),
    getJson(`${base}/item.json`).then((r) => (log("  ok item.json"), r)),
    getJson(`${base}/runesReforged.json`).then((r) => (log("  ok runesReforged.json"), r)),
    getJson(`${base}/summoner.json`).then((r) => (log("  ok summoner.json"), r)),
  ]);

  const versionDir = path.join(DATA_DIR, target);
  const kbDir = path.join(versionDir, "kb");
  const rawDir = path.join(versionDir, "raw");

  // Stage the whole patch first, then swap it in. An interrupted run must never
  // leave a half-written knowledge base that still looks complete.
  const stageDir = path.join(DATA_DIR, `.staging-${target}`);
  await rm(stageDir, { recursive: true, force: true });
  const stageRaw = path.join(stageDir, "raw");
  const stageKb = path.join(stageDir, "kb");

  await Promise.all([
    writeJson(path.join(stageRaw, "championFull.json"), championFull),
    writeJson(path.join(stageRaw, "item.json"), itemJson),
    writeJson(path.join(stageRaw, "runesReforged.json"), runesReforged),
    writeJson(path.join(stageRaw, "summoner.json"), summonerJson),
  ]);

  log("\nDistilling...");
  const champions = buildChampions(championFull);
  const items = buildItems(itemJson);
  const runes = buildRunes(runesReforged);
  const summoners = buildSummoners(summonerJson);

  const runeIds = runes.flatMap((t) => t.slots.flatMap((s) => s.runes.map((r) => r.id)));

  const index = {
    version: target,
    locale: flags.locale,
    generatedAt: new Date().toISOString(),
    counts: {
      champions: champions.length,
      items: items.length,
      itemsOnSummonersRift: items.filter((i) => i.purchasable && i.onSummonersRift).length,
      runeTrees: runes.length,
      runes: runeIds.length,
      summoners: summoners.length,
    },
    // AGENTS.md 5.2.4 - every id a model emits is checked against these.
    validIds: {
      championIds: champions.map((c) => c.id),
      championKeys: champions.map((c) => c.key),
      itemIds: items.map((i) => i.id),
      runeTreeIds: runes.map((t) => t.id),
      runeIds: [...runeIds].sort((a, b) => a - b),
      summonerKeys: summoners.map((s) => s.key),
    },
  };

  await Promise.all([
    writeJson(path.join(stageKb, "champions.json"), champions),
    writeJson(path.join(stageKb, "items.json"), items),
    writeJson(path.join(stageKb, "runes.json"), runes),
    writeJson(path.join(stageKb, "summoners.json"), summoners),
    writeJson(path.join(stageKb, "index.json"), index),
    writeText(path.join(stageKb, "corpus", "champions.txt"), championLines(champions)),
    writeText(path.join(stageKb, "corpus", "items.txt"), itemLines(items)),
    writeText(path.join(stageKb, "corpus", "runes.txt"), runeLines(runes)),
    writeText(path.join(stageKb, "corpus", "summoners.txt"), summonerLines(summoners)),
  ]);

  await swapIn(stageDir, versionDir);

  await writeJson(MANIFEST, {
    version: target,
    locale: flags.locale,
    fetchedAt: index.generatedAt,
    source: HOST,
    counts: index.counts,
    paths: {
      raw: path.relative(ROOT, rawDir).replaceAll("\\", "/"),
      kb: path.relative(ROOT, kbDir).replaceAll("\\", "/"),
    },
  });

  if (flags.prune) {
    for (const e of await readdir(DATA_DIR, { withFileTypes: true })) {
      if (!e.isDirectory() || e.name === target) continue;
      await rm(path.join(DATA_DIR, e.name), { recursive: true, force: true });
      log(`  pruned ${e.name}`);
    }
  }

  const c = index.counts;
  log(
    `\nDone - ${target} (${flags.locale}): ${c.champions} champions, ${c.items} items ` +
      `(${c.itemsOnSummonersRift} buyable on SR), ${c.runes} runes, ${c.summoners} summoner spells.`,
  );
  log(`Knowledge base: ${path.relative(ROOT, kbDir).replaceAll("\\", "/")}`);
}

main().catch((err) => {
  // `--soft` is for pipeline hooks (see `predev`): report the problem, but never
  // stop someone working because Riot's CDN is having a moment.
  if (process.argv.includes("--soft")) {
    console.warn(`ddragon-sync: skipped - ${err?.message ?? err}`);
    process.exit(0);
  }
  console.error(`ddragon-sync failed: ${err?.stack ?? err}`);
  process.exit(1);
});
