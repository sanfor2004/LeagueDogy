"use client";

/**
 * The window.
 *
 * 250 × 500, frameless, dark only — the real target size from AGENTS.md §4.
 * There is no desktop shell yet, so the title bar's minimise and close are
 * present but inert; they are wired when the shell lands.
 */

import { useState } from "react";

import {
  BodyScroll,
  ContextStrip,
  FooterBar,
  IconButton,
  Mono,
  Shell,
  StatusDot,
  TitleBar,
} from "@/components/ui-kit";
import { ROLE_LABEL, type PickChampion, type Role } from "@/lib/draft";

import { BootScreen } from "./boot-screen";
import { ChampSelect } from "./champ-select";
import type { Phase, StatusSnapshot } from "./types";

export interface AppWindowProps {
  readonly champions: readonly PickChampion[];
  readonly localPatch: string | null;
  readonly kbError: string | null;
}

export function AppWindow({ champions, localPatch, kbError }: AppWindowProps) {
  const [phase, setPhase] = useState<Phase>("boot");
  const [status, setStatus] = useState<StatusSnapshot | null>(null);
  const [role, setRole] = useState<Role>("mid");

  const modelReady = status?.model.state === "ready";
  const patch = status?.patch.local ?? localPatch;

  return (
    <Shell
      accent="warm"
      className="h-[500px] w-[250px] rounded-[var(--radius-window)] border border-ink-600"
    >
      <TitleBar
        title="league dogy"
        mark={
          <span aria-hidden className="text-accent">
            ◖
          </span>
        }
        actions={
          <>
            <IconButton label="Settings" size="sm" disabled>
              <span aria-hidden className="text-xs">
                ⚙
              </span>
            </IconButton>
            <IconButton label="Minimize" size="sm" disabled>
              <span aria-hidden className="text-xs">
                —
              </span>
            </IconButton>
            <IconButton label="Close" size="sm" variant="danger" disabled>
              <span aria-hidden className="text-xs">
                ✕
              </span>
            </IconButton>
          </>
        }
      />

      <ContextStrip
        left={phase === "boot" ? "Starting up" : "Champ select"}
        right={phase === "boot" ? undefined : ROLE_LABEL[role]}
      />

      <BodyScroll className="flex flex-col">
        {phase === "boot" ? (
          <BootScreen
            localPatch={localPatch}
            kbError={kbError}
            onStatus={setStatus}
            onReady={(snapshot) => {
              setStatus(snapshot);
              setPhase("select");
            }}
          />
        ) : (
          <ChampSelect
            champions={champions}
            modelReady={modelReady}
            role={role}
            onRoleChange={setRole}
          />
        )}
      </BodyScroll>

      <FooterBar>
        {/* Before the checks land the answer is unknown, not "offline". */}
        <StatusDot
          state={status === null ? "loading" : modelReady ? "ready" : "offline"}
          label={status === null ? "checking" : modelReady ? "ai ready" : "ai napping"}
        />
        <span className="flex-1" />
        <Mono tone="muted" className="text-2xs">
          {patch ?? "—"}
        </Mono>
      </FooterBar>
    </Shell>
  );
}
