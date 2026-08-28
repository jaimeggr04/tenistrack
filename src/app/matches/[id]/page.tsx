"use client";

import { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Protected } from "@/components/protected";
import { MatchCard } from "@/components/match-card";
import { useAllPlayers } from "@/hooks/use-players";
import type { Match, UserProfile } from "@/lib/types";

function MatchDetail({ me, matchId }: { me: UserProfile; matchId: string }) {
  const [match, setMatch] = useState<Match | null | undefined>(undefined);
  const { players } = useAllPlayers();
  const playersById = useMemo(
    () => Object.fromEntries(players.map((p) => [p.uid, p])),
    [players],
  );

  useEffect(() => {
    return onSnapshot(doc(db, "matches", matchId), (snap) => {
      setMatch(snap.exists() ? ({ id: snap.id, ...snap.data() } as Match) : null);
    });
  }, [matchId]);

  if (match === undefined) {
    return <p className="px-4 py-10 text-center text-sm text-text-muted">Cargando…</p>;
  }
  if (match === null) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="font-display text-xl font-bold uppercase">Partido no encontrado</p>
        <Link href="/dashboard" className="mt-3 inline-block text-sm text-clay hover:underline">
          Volver al ranking
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-6">
      <Link href="/dashboard" className="mb-4 inline-block text-sm text-text-muted hover:text-clay">
        ← Ranking
      </Link>
      <MatchCard match={match} viewerUid={me.uid} playersById={playersById} />
    </div>
  );
}

export default function MatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <Protected>{(me) => <MatchDetail me={me} matchId={id} />}</Protected>;
}
