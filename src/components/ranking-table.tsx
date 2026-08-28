"use client";

import Link from "next/link";
import clsx from "clsx";
import { Flame } from "lucide-react";
import { PlayerAvatar } from "@/components/player-avatar";
import type { UserProfile } from "@/lib/types";

export function RankingTable({
  players,
  mode,
  highlightUid,
}: {
  players: UserProfile[];
  mode: "global" | "season";
  highlightUid?: string;
}) {
  const field = mode === "global" ? "eloRating" : "seasonElo";
  const sorted = [...players].sort((a, b) => b[field] - a[field]);

  return (
    <div className="overflow-hidden rounded-2xl border border-border-line">
      {sorted.map((player, i) => {
        const rank = i + 1;
        const isTop3 = rank <= 3;
        return (
          <Link
            key={player.uid}
            href={`/players/${player.uid}`}
            className={clsx(
              "flex items-center gap-3 border-b border-border-line px-4 py-3 last:border-b-0 transition-colors hover:bg-surface-muted",
              player.uid === highlightUid && "bg-surface-muted",
            )}
          >
            <span
              className={clsx(
                "w-7 shrink-0 font-display text-xl font-extrabold tabular",
                isTop3 ? "text-clay" : "text-text-muted",
              )}
            >
              {rank}
            </span>
            <PlayerAvatar name={player.name} avatarUrl={player.avatarUrl} size={36} />
            <span className="min-w-0 flex-1 truncate font-medium">{player.name}</span>
            {player.currentStreak >= 2 && (
              <span className="hidden items-center gap-0.5 text-xs font-semibold text-clay sm:flex">
                <Flame size={14} />
                {player.currentStreak}
              </span>
            )}
            <span className="w-10 shrink-0 text-right font-mono text-xs text-text-muted tabular">
              {player.wins}-{player.losses}
            </span>
            <span className="w-14 shrink-0 text-right font-mono text-lg font-semibold tabular">
              {player[field]}
            </span>
          </Link>
        );
      })}
      {sorted.length === 0 && (
        <p className="px-4 py-8 text-center text-sm text-text-muted">
          Todavía no hay jugadores en el ranking.
        </p>
      )}
    </div>
  );
}
