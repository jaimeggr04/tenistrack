"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Protected } from "@/components/protected";
import { RankingTable } from "@/components/ranking-table";
import { HeatmapCalendar } from "@/components/heatmap-calendar";
import { MatchCard } from "@/components/match-card";
import { EmptyState } from "@/components/empty-state";
import { useAllPlayers } from "@/hooks/use-players";
import { useMatchesForUser, useRecentConfirmedMatches } from "@/hooks/use-matches";
import type { UserProfile } from "@/lib/types";

function DashboardContent({ me }: { me: UserProfile }) {
  const [mode, setMode] = useState<"global" | "season">("global");
  const { players } = useAllPlayers();
  const { matches: myMatches } = useMatchesForUser(me.uid);
  const { matches: recent } = useRecentConfirmedMatches(15);

  const playersById = useMemo(
    () => Object.fromEntries(players.map((p) => [p.uid, p])),
    [players],
  );

  const pending = myMatches.filter(
    (m) => m.status === "pending" && m.proposedBy !== me.uid,
  );

  const confirmedAll = recent;
  const rank =
    [...players].sort((a, b) => b.eloRating - a.eloRating).findIndex((p) => p.uid === me.uid) + 1;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6">
      {pending.length > 0 && (
        <section>
          <h2 className="mb-2 font-display text-lg font-bold uppercase tracking-tight text-clay">
            Esperando tu confirmación
          </h2>
          <div className="flex flex-col gap-3">
            {pending.map((m) => (
              <MatchCard key={m.id} match={m} viewerUid={me.uid} playersById={playersById} />
            ))}
          </div>
        </section>
      )}

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="Tu ELO" value={me.eloRating} accent />
        <StatTile label="Posición" value={rank ? `#${rank}` : "—"} />
        <StatTile label="Récord" value={`${me.wins}-${me.losses}`} />
        <StatTile label="Racha" value={me.currentStreak > 0 ? `+${me.currentStreak}` : me.currentStreak} />
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold uppercase tracking-tight">Ranking</h2>
          <div className="flex items-center gap-1 rounded-full border border-border-line p-1 text-sm">
            {(["global", "season"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`rounded-full px-3 py-1 font-medium transition-colors ${
                  mode === m ? "bg-clay text-chalk" : "text-text-muted"
                }`}
              >
                {m === "global" ? "General" : "Temporada"}
              </button>
            ))}
          </div>
        </div>
        <RankingTable players={players} mode={mode} highlightUid={me.uid} />
      </section>

      <section>
        <h2 className="mb-3 font-display text-xl font-bold uppercase tracking-tight">
          Actividad del grupo
        </h2>
        <div className="rounded-2xl border border-border-line bg-surface p-4">
          <HeatmapCalendar matches={confirmedAll} />
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold uppercase tracking-tight">
            Últimos partidos
          </h2>
          <Link
            href="/matches/new"
            className="inline-flex items-center gap-1 text-sm font-semibold text-clay hover:underline"
          >
            <Plus size={16} /> Nuevo
          </Link>
        </div>
        {recent.length === 0 ? (
          <EmptyState
            title="Sin partidos todavía"
            description="Registra el primer partido del grupo para arrancar el ranking."
            action={
              <Link
                href="/matches/new"
                className="rounded-full bg-clay px-4 py-2 text-sm font-semibold text-chalk"
              >
                Registrar partido
              </Link>
            }
          />
        ) : (
          <div className="flex flex-col gap-3">
            {recent.map((m) => (
              <MatchCard key={m.id} match={m} viewerUid={me.uid} playersById={playersById} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function StatTile({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-border-line bg-surface p-3.5">
      <p className="text-xs font-medium uppercase tracking-wide text-text-muted">{label}</p>
      <p
        className={`font-display text-3xl font-extrabold tabular ${accent ? "text-clay" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}

export default function DashboardPage() {
  return <Protected>{(me) => <DashboardContent me={me} />}</Protected>;
}
