"use client";

import { use, useMemo } from "react";
import Link from "next/link";
import { Swords } from "lucide-react";
import { Protected } from "@/components/protected";
import { PlayerAvatar } from "@/components/player-avatar";
import { BadgeList } from "@/components/badge-list";
import { EloChart } from "@/components/elo-chart";
import { HeatmapCalendar } from "@/components/heatmap-calendar";
import { MatchCard } from "@/components/match-card";
import { EmptyState } from "@/components/empty-state";
import { usePlayer, useAllPlayers } from "@/hooks/use-players";
import { useMatchesForUser } from "@/hooks/use-matches";
import type { UserProfile } from "@/lib/types";

function PlayerProfile({ me, targetUid }: { me: UserProfile; targetUid: string }) {
  const { player, loading } = usePlayer(targetUid);
  const { players } = useAllPlayers();
  const { matches } = useMatchesForUser(targetUid);

  const playersById = useMemo(
    () => Object.fromEntries(players.map((p) => [p.uid, p])),
    [players],
  );
  const rank =
    [...players].sort((a, b) => b.eloRating - a.eloRating).findIndex((p) => p.uid === targetUid) + 1;
  const confirmed = matches.filter((m) => m.status === "confirmed");

  if (loading) {
    return <p className="px-4 py-10 text-center text-sm text-text-muted">Cargando…</p>;
  }

  if (!player) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="font-display text-xl font-bold uppercase">Jugador no encontrado</p>
        <Link href="/dashboard" className="mt-3 inline-block text-sm text-clay hover:underline">
          Volver al ranking
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6">
      <section className="flex flex-col items-center gap-3 text-center sm:flex-row sm:items-end sm:text-left">
        <PlayerAvatar name={player.name} avatarUrl={player.avatarUrl} size={72} />
        <div className="flex-1">
          <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight">
            {player.name}
          </h1>
          <p className="text-sm text-text-muted">
            #{rank || "—"} en el ranking · {player.wins}-{player.losses} ·{" "}
            {player.currentStreak > 0
              ? `${player.currentStreak} victorias seguidas`
              : player.currentStreak < 0
                ? `${Math.abs(player.currentStreak)} derrotas seguidas`
                : "sin racha"}
          </p>
        </div>
        <div className="text-center">
          <p className="font-display text-5xl font-extrabold tabular text-clay">
            {player.eloRating}
          </p>
          <p className="text-xs uppercase tracking-wide text-text-muted">ELO</p>
        </div>
        {player.uid !== me.uid && (
          <Link
            href={`/h2h/${player.uid}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-border-line px-4 py-2 text-sm font-semibold hover:border-clay hover:text-clay"
          >
            <Swords size={16} /> Cara a cara
          </Link>
        )}
      </section>

      <section>
        <h2 className="mb-2 font-display text-lg font-bold uppercase tracking-tight">Logros</h2>
        <BadgeList badgeIds={player.badges} />
      </section>

      <section>
        <h2 className="mb-2 font-display text-lg font-bold uppercase tracking-tight">
          Evolución del ELO
        </h2>
        <div className="rounded-2xl border border-border-line bg-surface p-4">
          <EloChart matches={matches} uid={player.uid} />
        </div>
      </section>

      <section>
        <h2 className="mb-2 font-display text-lg font-bold uppercase tracking-tight">
          Actividad
        </h2>
        <div className="rounded-2xl border border-border-line bg-surface p-4">
          <HeatmapCalendar matches={confirmed} />
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-display text-lg font-bold uppercase tracking-tight">
          Partidos recientes
        </h2>
        {confirmed.length === 0 ? (
          <EmptyState title="Sin partidos" description="Todavía no hay partidos confirmados." />
        ) : (
          <div className="flex flex-col gap-3">
            {confirmed.slice(0, 10).map((m) => (
              <MatchCard key={m.id} match={m} viewerUid={me.uid} playersById={playersById} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function PlayerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <Protected>{(me) => <PlayerProfile me={me} targetUid={id} />}</Protected>;
}
