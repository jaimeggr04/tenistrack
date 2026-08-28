"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { addDoc, collection } from "firebase/firestore";
import { Minus, Plus, UserPlus } from "lucide-react";
import { db } from "@/lib/firebase";
import { didWin } from "@/lib/elo";
import { PredictionBar } from "@/components/prediction-bar";
import { PlayerAvatar } from "@/components/player-avatar";
import { EmptyState } from "@/components/empty-state";
import type { Surface, UserProfile } from "@/lib/types";

const SURFACES: { value: Surface; label: string }[] = [
  { value: "clay", label: "Tierra batida" },
  { value: "hard", label: "Pista dura" },
  { value: "grass", label: "Hierba" },
  { value: "indoor", label: "Pista cubierta" },
];

export function MatchForm({
  me,
  opponents,
  seasonId,
}: {
  me: UserProfile;
  opponents: UserProfile[];
  seasonId: string;
}) {
  const router = useRouter();
  const [opponentUid, setOpponentUid] = useState(opponents[0]?.uid ?? "");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [surface, setSurface] = useState<Surface | "">("");
  const [sets, setSets] = useState([
    { a: 6, b: 3 },
    { a: 6, b: 4 },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const opponent = opponents.find((o) => o.uid === opponentUid);

  const setsA = sets.map((s) => s.a);
  const setsB = sets.map((s) => s.b);
  const validSets = sets.every((s) => s.a !== s.b && s.a >= 0 && s.b >= 0);

  const winnerLabel = useMemo(() => {
    if (!validSets || !opponent) return null;
    return didWin(setsA, setsB) === "a" ? me.name : opponent.name;
  }, [validSets, setsA, setsB, me.name, opponent]);

  function updateSet(i: number, side: "a" | "b", value: number) {
    setSets((prev) => prev.map((s, idx) => (idx === i ? { ...s, [side]: value } : s)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!opponent) return setError("Elige un rival.");
    if (!validSets) return setError("Revisa el resultado: cada set necesita un ganador claro.");

    setSubmitting(true);
    setError(null);
    try {
      const doc = await addDoc(collection(db, "matches"), {
        playerA: me.uid,
        playerB: opponent.uid,
        setsA,
        setsB,
        winner: null,
        date: new Date(date).toISOString(),
        surface: surface || null,
        status: "pending",
        proposedBy: me.uid,
        confirmedBy: null,
        seasonId,
        eloDelta: null,
        eloABefore: null,
        eloBBefore: null,
        eloAAfter: null,
        eloBAfter: null,
        comment: null,
        newBadges: [],
        createdAt: new Date().toISOString(),
      });
      router.push(`/matches/${doc.id}`);
    } catch (err) {
      console.error(err);
      setError("No se pudo registrar el partido. Inténtalo de nuevo.");
      setSubmitting(false);
    }
  }

  if (opponents.length === 0) {
    return (
      <EmptyState
        title="Todavía estás solo aquí"
        description={
          me.isAdmin
            ? "Invita al menos a un amigo más para poder registrar partidos."
            : "Todavía no hay más jugadores invitados al grupo. Pide a un admin que invite a alguien."
        }
        action={
          me.isAdmin ? (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full bg-clay px-4 py-2 text-sm font-semibold text-chalk"
            >
              <UserPlus size={16} /> Invitar jugador
            </Link>
          ) : undefined
        }
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div>
        <label className="mb-2 block text-sm font-semibold">Rival</label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {opponents.map((o) => (
            <button
              type="button"
              key={o.uid}
              onClick={() => setOpponentUid(o.uid)}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm transition-colors ${
                o.uid === opponentUid
                  ? "border-clay bg-clay/10"
                  : "border-border-line hover:border-clay/50"
              }`}
            >
              <PlayerAvatar name={o.name} avatarUrl={o.avatarUrl} size={24} />
              <span className="truncate">{o.name}</span>
            </button>
          ))}
        </div>
      </div>

      {opponent && (
        <div className="rounded-2xl border border-border-line bg-surface p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">
            Predicción
          </p>
          <PredictionBar
            nameA={me.name}
            ratingA={me.eloRating}
            nameB={opponent.name}
            ratingB={opponent.eloRating}
          />
        </div>
      )}

      <div>
        <label className="mb-2 block text-sm font-semibold">Resultado por sets</label>
        <div className="flex flex-col gap-2">
          {sets.map((s, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="w-14 shrink-0 text-xs text-text-muted">Set {i + 1}</span>
              <input
                type="number"
                min={0}
                max={7}
                value={s.a}
                onChange={(e) => updateSet(i, "a", Number(e.target.value))}
                className="w-16 rounded-lg border border-border-line bg-transparent px-2 py-1.5 text-center font-mono tabular"
                aria-label={`Set ${i + 1}, juegos de ${me.name}`}
              />
              <span className="text-text-muted">–</span>
              <input
                type="number"
                min={0}
                max={7}
                value={s.b}
                onChange={(e) => updateSet(i, "b", Number(e.target.value))}
                className="w-16 rounded-lg border border-border-line bg-transparent px-2 py-1.5 text-center font-mono tabular"
                aria-label={`Set ${i + 1}, juegos de ${opponent?.name ?? "rival"}`}
              />
              {sets.length > 1 && (
                <button
                  type="button"
                  onClick={() => setSets((prev) => prev.filter((_, idx) => idx !== i))}
                  className="ml-auto text-text-muted hover:text-fault"
                  aria-label="Quitar set"
                >
                  <Minus size={16} />
                </button>
              )}
            </div>
          ))}
          {sets.length < 5 && (
            <button
              type="button"
              onClick={() => setSets((prev) => [...prev, { a: 6, b: 0 }])}
              className="flex items-center gap-1 self-start text-sm font-medium text-clay hover:underline"
            >
              <Plus size={16} /> Añadir set
            </button>
          )}
        </div>
        {winnerLabel && (
          <p className="mt-2 text-sm text-text-muted">
            Ganador: <span className="font-semibold text-foreground">{winnerLabel}</span>
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-2 block text-sm font-semibold">Fecha</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-lg border border-border-line bg-transparent px-3 py-2"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold">Superficie</label>
          <select
            value={surface}
            onChange={(e) => setSurface(e.target.value as Surface | "")}
            className="w-full rounded-lg border border-border-line bg-transparent px-3 py-2"
          >
            <option value="">Sin especificar</option>
            {SURFACES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <p className="text-sm font-medium text-fault">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="rounded-full bg-clay px-5 py-3 font-semibold text-chalk transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {submitting ? "Registrando…" : "Registrar partido"}
      </button>
      <p className="text-xs text-text-muted">
        El resultado no afecta al ELO hasta que {opponent?.name ?? "tu rival"} lo confirme.
      </p>
    </form>
  );
}
