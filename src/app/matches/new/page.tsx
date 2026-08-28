"use client";

import { Protected } from "@/components/protected";
import { MatchForm } from "@/components/match-form";
import { useAllPlayers } from "@/hooks/use-players";
import { currentQuarterId } from "@/lib/season";
import type { UserProfile } from "@/lib/types";

function NewMatchContent({ me }: { me: UserProfile }) {
  const { players, loading } = useAllPlayers();
  const opponents = players.filter((p) => p.uid !== me.uid);

  return (
    <div className="mx-auto w-full max-w-md px-4 py-6">
      <h1 className="mb-6 font-display text-2xl font-extrabold uppercase tracking-tight">
        Nuevo partido
      </h1>
      {loading ? (
        <p className="text-sm text-text-muted">Cargando jugadores…</p>
      ) : (
        <MatchForm me={me} opponents={opponents} seasonId={currentQuarterId()} />
      )}
    </div>
  );
}

export default function NewMatchPage() {
  return <Protected>{(me) => <NewMatchContent me={me} />}</Protected>;
}
