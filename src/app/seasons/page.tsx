"use client";

import { useState } from "react";
import { Trophy } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Protected } from "@/components/protected";
import { RankingTable } from "@/components/ranking-table";
import { EmptyState } from "@/components/empty-state";
import { useAllPlayers } from "@/hooks/use-players";
import { useSeasons } from "@/hooks/use-seasons";
import { authFetch, ApiError } from "@/lib/api-client";
import { currentQuarterLabel } from "@/lib/season";
import type { UserProfile } from "@/lib/types";

function SeasonsContent({ me }: { me: UserProfile }) {
  const { players } = useAllPlayers();
  const { seasons, loading } = useSeasons();
  const [closing, setClosing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const past = seasons.filter((s) => !s.active);

  async function closeSeason() {
    if (!confirm("¿Cerrar la temporada actual y empezar una nueva? Esto reinicia el ELO de temporada de todos.")) {
      return;
    }
    setClosing(true);
    setError(null);
    try {
      await authFetch("/api/seasons/close");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo cerrar la temporada.");
    } finally {
      setClosing(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight">
          Temporadas
        </h1>
        {me.isAdmin && (
          <button
            onClick={closeSeason}
            disabled={closing}
            className="rounded-full border border-clay px-3 py-1.5 text-xs font-semibold text-clay disabled:opacity-50"
          >
            {closing ? "Cerrando…" : "Cerrar temporada actual"}
          </button>
        )}
      </div>
      {error && <p className="text-sm font-medium text-fault">{error}</p>}

      <section>
        <h2 className="mb-2 font-display text-lg font-bold uppercase tracking-tight">
          {currentQuarterLabel()} · en curso
        </h2>
        <RankingTable players={players} mode="season" highlightUid={me.uid} />
      </section>

      <section>
        <h2 className="mb-3 font-display text-lg font-bold uppercase tracking-tight">
          Campeones anteriores
        </h2>
        {!loading && past.length === 0 && (
          <EmptyState
            title="Sin historial todavía"
            description="Cuando se cierre la primera temporada, aparecerá aquí el campeón."
          />
        )}
        <div className="flex flex-col gap-3">
          {past.map((s) => (
            <div key={s.id} className="rounded-2xl border border-border-line bg-surface p-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="font-display text-lg font-bold uppercase tracking-tight">
                  {s.label}
                </p>
                <p className="text-xs text-text-muted">
                  {s.endDate && format(new Date(s.endDate), "d MMM yyyy", { locale: es })}
                </p>
              </div>
              {s.finalStandings[0] && (
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-clay">
                  <Trophy size={16} /> {s.finalStandings[0].name} · {s.finalStandings[0].seasonElo} ELO
                </div>
              )}
              <ol className="flex flex-col gap-1 text-sm text-text-muted">
                {s.finalStandings.slice(1, 5).map((st) => (
                  <li key={st.uid}>
                    {st.rank}. {st.name} — {st.seasonElo}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function SeasonsPage() {
  return <Protected>{(me) => <SeasonsContent me={me} />}</Protected>;
}
