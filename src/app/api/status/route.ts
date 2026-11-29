/**
 * Startup checks for the boot screen.
 *
 * Both checks reach the network — Riot's static CDN for the patch number and
 * `127.0.0.1` for the model runtime — so they run here rather than in the page
 * render. The window paints immediately and fills these in, which is what
 * AGENTS.md §5.2.5 asks for.
 */

import { checkFreshness, type Freshness } from "@/lib/ddragon";
import { probeModelRuntime, type ModelStatus } from "@/lib/model/probe";

export const dynamic = "force-dynamic";

export interface StatusResponse {
  readonly patch: Freshness;
  readonly model: ModelStatus;
}

export async function GET(): Promise<Response> {
  // Neither check can reject, so one slow probe never sinks the other.
  const [patch, model] = await Promise.all([checkFreshness(), probeModelRuntime()]);
  const body: StatusResponse = { patch, model };
  return Response.json(body);
}
