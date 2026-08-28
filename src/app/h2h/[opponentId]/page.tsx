"use client";

import { use, useMemo } from "react";
import Link from "next/link";
import { Protected } from "@/components/protected";
import { PlayerAvatar } from "@/components/player-avatar";
import { PredictionBar } from "@/components/prediction-bar";
import { MatchCard } from "@/components/match-card";
import { EmptyState } from "@/components/empty-state";
import { usePlayer, useAllPlayers } from "@/hooks/use-players";
import { useMatchesForUser } from "@/hooks/use-matches";
import type { UserProfile } from "@/lib/types";

function H2HContent({ me, opponentId }: { me: UserProfile; opponentId: string }) {
  const { player: opponent, loading } = usePlayer(opponentId);
  const { players } = useAllPlayers();
  const { matches } = useMatchesForUser(me.uid);

  const playersById = useMemo(
    () => Object.fromEntries(players.map((p) => [p.uid, p])),
    [players],
  );

  const headToHead = matches
    .filter(
      (m) =>
        m.status === "confirmed" &&
        (m.playerA === opponentId || m.playerB === opponentId),
    )
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  const myWins = headToHead.filter((m) => m.winner === me.uid).length;
  const theirWins = headToHead.length - myWins;

  if (loading) {
    return <p className="px-4 py-10 text-center text-sm text-text-muted">Cargando…</p>;
  }

  if (!opponent) {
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
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-6">
      <section className="flex items-center justify-center gap-6">
        <div className="flex flex-col items-center gap-2">
          <PlayerAvatar name={me.name} avatarUrl={me.avatarUrl} size={56} />
          <p className="text-sm font-semibold">{me.name}</p>
        </div>
        <div className="text-center">
          <p className="font-display text-4xl font-extrabold tabular">
            {myWins}–{theirWins}
          </p>
          <p className="text-xs uppercase tracking-wide text-text-muted">Cara a cara</p>
        </div>
        <div className="flex flex-col items-center gap-2">
          <PlayerAvatar name={opponent.name} avatarUrl={opponent.avatarUrl} size={56} />
          <p className="text-sm font-semibold">{opponent.name}</p>
        </div>
      </section>

      <section className="rounded-2xl border border-border-line bg-surface p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">
          Si jugarais hoy
        </p>
        <PredictionBar
          nameA={me.name}
          ratingA={me.eloRating}
          nameB={opponent.name}
          ratingB={opponent.eloRating}
        />
      </section>

      <section>
        <h2 className="mb-3 font-display text-lg font-bold uppercase tracking-tight">
          Historial de enfrentamientos
        </h2>
        {headToHead.length === 0 ? (
          <EmptyState
            title="Nunca os habéis enfrentado"
            description={`Registra un partido contra ${opponent.name} para empezar la rivalidad.`}
          />
        ) : (
          <div className="flex flex-col gap-3">
            {headToHead.map((m) => (
              <MatchCard key={m.id} match={m} viewerUid={me.uid} playersById={playersById} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function H2HPage({
  params,
}: {
  params: Promise<{ opponentId: string }>;
}) {
  const { opponentId } = use(params);
  return <Protected>{(me) => <H2HContent me={me} opponentId={opponentId} />}</Protected>;
}
