"use client";

/**
 * Boot screen — "is everything current?" before the app is useful.
 *
 * Runs the checks that need the network, shows each one resolving, and never
 * traps the player: a stale patch or a sleeping model is a warning with a way
 * forward, not a wall.
 */

import { useEffect, useState } from "react";

import { Alert, Button, Mono, Row, RowList, StatusDot, Text } from "@/components/ui-kit";

import type { StatusSnapshot } from "./types";

type CheckState = "loading" | "ready" | "offline";

interface CheckRow {
  readonly id: string;
  readonly label: string;
  readonly state: CheckState;
  /** Kept short — the window is 250px and `Row` gives this one line. */
  readonly sub: string;
  readonly trailing?: string;
}

export interface BootScreenProps {
  /** Patch read off disk during the server render — present before any fetch. */
  readonly localPatch: string | null;
  readonly kbError: string | null;
  /** Fires as soon as the checks land, so the window chrome can update. */
  readonly onStatus: (snapshot: StatusSnapshot) => void;
  readonly onReady: (snapshot: StatusSnapshot) => void;
}

export function BootScreen({ localPatch, kbError, onStatus, onReady }: BootScreenProps) {
  const [snapshot, setSnapshot] = useState<StatusSnapshot | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (kbError !== null) return;

    let cancelled = false;

    void (async () => {
      try {
        const res = await fetch("/api/status", { cache: "no-store" });
        if (!res.ok) throw new Error(`status ${res.status}`);
        const body = (await res.json()) as StatusSnapshot;
        if (cancelled) return;
        setSnapshot(body);
        onStatus(body);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [kbError, attempt, onStatus]);

  const settled = snapshot !== null || failed;

  const patchCheck: CheckRow = (() => {
    if (kbError !== null) {
      return { id: "patch", label: "Patch data", state: "offline", sub: "Not downloaded." };
    }
    if (snapshot === null) {
      return {
        id: "patch",
        label: "Patch data",
        state: failed ? "offline" : "loading",
        sub: failed ? "Couldn't check." : "Checking…",
        trailing: localPatch ?? undefined,
      };
    }
    const { patch } = snapshot;
    const sub =
      patch.state === "current"
        ? "Up to date."
        : patch.state === "stale"
          ? `Live is ${patch.live}.`
          : "Offline — using local.";
    return {
      id: "patch",
      label: "Patch data",
      state: patch.state === "stale" ? "offline" : "ready",
      sub,
      trailing: patch.local ?? undefined,
    };
  })();

  const modelCheck: CheckRow = (() => {
    if (snapshot === null) {
      return {
        id: "model",
        label: "Local AI",
        state: failed ? "offline" : "loading",
        sub: failed ? "Couldn't check." : "Looking…",
      };
    }
    const { model } = snapshot;
    return {
      id: "model",
      label: "Local AI",
      state: model.state,
      sub: model.state === "ready" ? "Ready." : "Napping — quick picks.",
      trailing: model.models[0],
    };
  })();

  const checks = [patchCheck, modelCheck];

  // If the checks themselves failed we still know what is on disk, so the
  // player can carry on with quick picks rather than being stuck here.
  const degraded: StatusSnapshot = {
    patch: {
      state: "unknown",
      local: localPatch,
      live: null,
      message: localPatch !== null ? `Offline — working from patch ${localPatch}.` : "No patch data.",
      checkedAt: new Date().toISOString(),
    },
    model: { state: "offline", models: [], message: "AI's napping — using quick picks." },
  };

  return (
    <div className="flex h-full flex-col gap-3">
      <Text size="sm" tone="muted">
        {settled ? "Here's where things stand." : "Sniffing around…"}
      </Text>

      <RowList>
        {checks.map((check) => (
          <Row
            key={check.id}
            // The dot carries the check name, so the row never prints it twice.
            label={<StatusDot state={check.state} label={check.label} />}
            sub={check.sub}
            trailing={
              check.trailing !== undefined ? (
                <Mono tone="muted" className="text-2xs">
                  {check.trailing}
                </Mono>
              ) : undefined
            }
          />
        ))}
      </RowList>

      {kbError !== null ? (
        <Alert tone="danger" title="No patch data">
          Run <Mono className="text-2xs">npm run ddragon:sync</Mono> and reopen the window.
        </Alert>
      ) : null}

      {snapshot?.patch.state === "stale" ? (
        <Alert tone="warning" title={`Patch ${snapshot.patch.live} is out`}>
          Quick picks still work on {snapshot.patch.local}. Run{" "}
          <Mono className="text-2xs">npm run ddragon:sync</Mono> to catch up.
        </Alert>
      ) : null}

      {failed ? (
        <Alert tone="warning" title="Couldn't run the checks">
          Working from what&apos;s on disk.
        </Alert>
      ) : null}

      <span className="flex-1" />

      <div className="flex flex-col gap-1.5">
        <Button
          variant="primary"
          block
          busy={!settled}
          disabled={kbError !== null}
          onClick={() => onReady(snapshot ?? degraded)}
        >
          {settled ? "Let's draft" : "Checking…"}
        </Button>
        {failed ? (
          <Button
            variant="ghost"
            size="sm"
            block
            onClick={() => {
              // Reset here rather than in the effect — a synchronous setState
              // in an effect body cascades renders.
              setFailed(false);
              setSnapshot(null);
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </Button>
        ) : null}
      </div>
    </div>
  );
}
