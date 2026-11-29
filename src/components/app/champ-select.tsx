"use client";

/**
 * Champ select.
 *
 * Compliance notes, because this is the screen the rules are about:
 *   §5.1 — no player names, no timers on anyone, no lock-in, no auto-accept.
 *          The enemy board is typed in by the player; nothing is read from the
 *          game and nothing is ever sent to it.
 *   §5.2.5 — suggestions come from `quickPicks`, which needs no model, so the
 *          screen is useful the instant it opens.
 */

import { useMemo, useState } from "react";

import {
  Card,
  Chip,
  Divider,
  Eyebrow,
  FinePrint,
  Input,
  Panel,
  PanelHeader,
  Rating,
  Row,
  RowList,
  Segmented,
  Text,
} from "@/components/ui-kit";
import {
  quickPicks,
  ROLE_SHORT,
  ROLES,
  searchChampions,
  type PickChampion,
  type Role,
} from "@/lib/draft";

const MAX_ENEMIES = 5;

export interface ChampSelectProps {
  readonly champions: readonly PickChampion[];
  readonly modelReady: boolean;
  /** Owned by the window so the context strip can show it. */
  readonly role: Role;
  readonly onRoleChange: (role: Role) => void;
}

export function ChampSelect({ champions, modelReady, role, onRoleChange }: ChampSelectProps) {
  const [enemyIds, setEnemyIds] = useState<readonly string[]>([]);
  const [query, setQuery] = useState("");

  const byId = useMemo(
    () => new Map(champions.map((c) => [c.id, c] as const)),
    [champions],
  );

  const enemies = useMemo(
    () => enemyIds.map((id) => byId.get(id)).filter((c): c is PickChampion => c !== undefined),
    [enemyIds, byId],
  );

  const matches = useMemo(() => {
    if (query.trim() === "") return [];
    return searchChampions(champions, query).filter((c) => !enemyIds.includes(c.id));
  }, [champions, query, enemyIds]);

  const suggestions = useMemo(
    () => quickPicks({ champions, role, enemyIds, limit: 5 }),
    [champions, role, enemyIds],
  );

  const full = enemyIds.length >= MAX_ENEMIES;

  const addEnemy = (id: string): void => {
    if (full || enemyIds.includes(id)) return;
    setEnemyIds((current) => [...current, id]);
    setQuery("");
  };

  const removeEnemy = (id: string): void => {
    setEnemyIds((current) => current.filter((c) => c !== id));
  };

  const [top, ...rest] = suggestions;

  return (
    <div className="flex flex-col gap-3">
      <Segmented
        label="Your role"
        items={ROLES.map((r) => ({ id: r, label: ROLE_SHORT[r] }))}
        value={role}
        onChange={onRoleChange}
      />

      <div>
        <Input
          label="Against"
          placeholder={full ? "Board is full" : "Type a name…"}
          value={query}
          disabled={full}
          onChange={(e) => setQuery(e.target.value)}
        />

        {matches.length > 0 ? (
          <div className="mt-1.5">
            <RowList>
              {matches.map((c) => (
                <Row key={c.id} label={c.name} onClick={() => addEnemy(c.id)} />
              ))}
            </RowList>
          </div>
        ) : null}

        {enemies.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-1">
            {enemies.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => removeEnemy(c.id)}
                aria-label={`Remove ${c.name}`}
                className="rounded-[var(--radius-badge)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
              >
                <Chip tone="neutral">{c.name} ✕</Chip>
              </button>
            ))}
          </div>
        ) : matches.length === 0 ? (
          <Text size="sm" tone="faint" className="mt-1.5">
            Add their picks to re-sort.
          </Text>
        ) : null}
      </div>

      <Divider />

      {top !== undefined ? (
        <>
          <Card selected>
            <Eyebrow tone="accent">Top pick</Eyebrow>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <span className="text-md font-semibold text-paper">{top.champion.name}</span>
              <Rating value={top.rating} />
            </div>
            <Text size="sm" tone="muted" className="mt-1">
              {top.reason}
            </Text>
          </Card>

          {rest.length > 0 ? (
            <div>
              <Eyebrow className="mb-1.5">Also good</Eyebrow>
              <RowList>
                {rest.map((s) => (
                  <Row
                    key={s.champion.id}
                    label={s.champion.name}
                    sub={s.reason}
                    trailing={<Rating value={s.rating} size="sm" />}
                  />
                ))}
              </RowList>
            </div>
          ) : null}
        </>
      ) : (
        <Panel>
          <PanelHeader label="No picks" />
          <Text size="sm" tone="muted">
            Nothing left for this role. Take a champion off the board.
          </Text>
        </Panel>
      )}

      <FinePrint>
        {modelReady
          ? "Ordered from patch data. Roles, range and difficulty — not win rates."
          : "Quick picks from patch data. Roles, range and difficulty — not win rates."}
      </FinePrint>
    </div>
  );
}
