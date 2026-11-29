/** Shared types for the app window screens. */

import type { Freshness } from "@/lib/ddragon";
import type { ModelStatus } from "@/lib/model/probe";

/** What `/api/status` answers with — the result of the boot checks. */
export interface StatusSnapshot {
  readonly patch: Freshness;
  readonly model: ModelStatus;
}

export type Phase = "boot" | "select";
