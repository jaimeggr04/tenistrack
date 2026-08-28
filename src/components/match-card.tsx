"use client";

import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import clsx from "clsx";
import { Check, X } from "lucide-react";
import { PlayerAvatar } from "@/components/player-avatar";
import { SurfacePill } from "@/components/surface-pill";
import { BADGES } from "@/lib/badges";
import { authFetch, ApiError } from "@/lib/api-client";
import type { Match, UserProfile } from "@/lib/types";

function ScoreLine({ setsA, setsB, winner, playerA }: Match) {
  return (
    <div className="flex gap-2 font-mono text-lg font-semibold tabular">
      {setsA.map((s, i) => (
        <span
          key={i}
          className={clsx(
            "flex flex-col items-center",
            winner && (s > setsB[i] ? "text-clay" : "text-text-muted"),
          )}
        >
          <span>{s}</span>
          <span className="text-xs text-text-muted">{setsB[i]}</span>
        </span>
      ))}
      <span className="sr-only">{playerA}</span>
    </div>
  );
}

export function MatchCard({
  match,
  viewerUid,
  playersById,
}: {
  match: Match;
  viewerUid: string;
  playersById: Record<string, UserProfile>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const playerA = playersById[match.playerA];
  const playerB = playersById[match.playerB];
  const isOpponent =
    match.status === "pending" &&
    match.proposedBy !== viewerUid &&
    [match.playerA, match.playerB].includes(viewerUid);
  const viewerIsA = match.playerA === viewerUid;
  const viewerDelta =
    match.status === "confirmed" && match.eloDelta !== null
      ? (match.winner === viewerUid ? 1 : -1) * match.eloDelta
      : null;

  async function act(action: "confirm" | "dispute") {
    setBusy(true);
    setError(null);
    try {
      await authFetch(`/api/matches/${action}`, { matchId: match.id });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Algo falló.");
    } finally {
      setBusy(false);
    }
  }

  if (!playerA || !playerB) return null;

  return (
    <div className="rounded-2xl border border-border-line bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-1 items-center gap-3">
          <div className="flex flex-1 flex-col gap-2">
            {[playerA, playerB].map((p) => (
              <Link
                key={p.uid}
                href={`/players/${p.uid}`}
                className="flex items-center gap-2 hover:text-clay"
              >
                <PlayerAvatar name={p.name} avatarUrl={p.avatarUrl} size={26} />
                <span
                  className={clsx(
                    "truncate text-sm",
                    match.winner === p.uid && "font-semibold",
                  )}
                >
                  {p.name}
                </span>
              </Link>
            ))}
          </div>
          <ScoreLine {...match} />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-text-muted">
        <span>{format(new Date(match.date), "d MMM yyyy", { locale: es })}</span>
        <SurfacePill surface={match.surface} />
        {match.status === "pending" && (
          <span className="rounded-full bg-clay/15 px-2 py-0.5 font-medium text-clay">
            Pendiente de confirmación
          </span>
        )}
        {match.status === "disputed" && (
          <span className="rounded-full bg-fault/15 px-2 py-0.5 font-medium text-fault">
            En disputa
          </span>
        )}
        {viewerDelta !== null && (
          <span
            className={clsx(
              "rounded-full px-2 py-0.5 font-mono font-semibold tabular",
              viewerDelta >= 0 ? "bg-ace/25 text-ace-strong" : "bg-fault/15 text-fault",
            )}
          >
            {viewerDelta >= 0 ? "+" : ""}
            {viewerDelta} ELO
          </span>
        )}
      </div>

      {match.status === "confirmed" && match.comment && (
        <p className="mt-2 text-sm italic text-text-muted">{match.comment}</p>
      )}

      {match.status === "confirmed" && match.newBadges.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {match.newBadges.map((id) => {
            const badge = BADGES[id];
            if (!badge) return null;
            return (
              <span
                key={id}
                className="rounded-full bg-ace/25 px-2 py-0.5 text-xs font-medium text-ace-strong"
              >
                {badge.emoji} {badge.label} desbloqueado
              </span>
            );
          })}
        </div>
      )}

      {isOpponent && (
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => act("confirm")}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-ace-strong px-3 py-2 text-sm font-semibold text-ink transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <Check size={16} /> Confirmar
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => act("dispute")}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-fault px-3 py-2 text-sm font-semibold text-fault transition-opacity hover:opacity-80 disabled:opacity-50"
          >
            <X size={16} /> Impugnar
          </button>
        </div>
      )}
      {match.status === "pending" && !isOpponent && match.proposedBy === viewerUid && (
        <p className="mt-3 text-xs text-text-muted">
          Esperando confirmación de {viewerIsA ? playerB.name : playerA.name}.
        </p>
      )}
      {error && <p className="mt-2 text-xs font-medium text-fault">{error}</p>}
    </div>
  );
}
