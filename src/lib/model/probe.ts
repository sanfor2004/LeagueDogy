/**
 * Is a local model runtime listening?
 *
 * A liveness probe and nothing more — the runtime itself is still deferred
 * (AGENTS.md §1). It exists so the app can tell the player whether it is about
 * to reason or fall back to quick picks, which §5.2.5 requires it to be honest
 * about.
 *
 * Only `127.0.0.1` is contacted, which is what §5.2.3 allows.
 */

const DEFAULT_HOST = "http://127.0.0.1:11434";
const TIMEOUT_MS = 1_500;

export type ModelState = "ready" | "offline";

export interface ModelStatus {
  readonly state: ModelState;
  /** Model ids the runtime reports, when it answers. */
  readonly models: readonly string[];
  /** Short, user-facing line. Follows the voice rules in AGENTS.md §4.6. */
  readonly message: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Reads model names out of an Ollama `/api/tags` body, tolerating surprises. */
function readModelNames(body: unknown): string[] {
  if (!isRecord(body) || !Array.isArray(body.models)) return [];
  return body.models
    .map((m) => (isRecord(m) && typeof m.name === "string" ? m.name : null))
    .filter((n): n is string => n !== null);
}

/**
 * Probes the runtime. Never throws — an absent runtime is the normal case, not
 * an error, and the app has to keep working either way.
 */
export async function probeModelRuntime(host: string = DEFAULT_HOST): Promise<ModelStatus> {
  try {
    const res = await fetch(`${host}/api/tags`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    if (!res.ok) {
      return { state: "offline", models: [], message: "AI's napping — using quick picks." };
    }
    const models = readModelNames(await res.json());
    return {
      state: "ready",
      models,
      message: models.length > 0 ? `AI ready — ${models[0]}.` : "AI ready.",
    };
  } catch {
    return { state: "offline", models: [], message: "AI's napping — using quick picks." };
  }
}
