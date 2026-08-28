"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { addDoc, collection, doc, updateDoc } from "firebase/firestore";
import { Check, Swords, UserPlus, X } from "lucide-react";
import clsx from "clsx";
import { db } from "@/lib/firebase";
import { Protected } from "@/components/protected";
import { PlayerAvatar } from "@/components/player-avatar";
import { EmptyState } from "@/components/empty-state";
import { useAllPlayers } from "@/hooks/use-players";
import { useChallengesForUser } from "@/hooks/use-challenges";
import type { Challenge, UserProfile } from "@/lib/types";
import { format } from "date-fns";
import { es } from "date-fns/locale";

const STATUS_LABEL: Record<Challenge["status"], string> = {
  pending: "Pendiente",
  accepted: "Aceptado",
  declined: "Rechazado",
  cancelled: "Cancelado",
};

function ChallengeForm({ me, opponents }: { me: UserProfile; opponents: UserProfile[] }) {
  const [toUid, setToUid] = useState(opponents[0]?.uid ?? "");
  const [when, setWhen] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!toUid || !when) return;
    setSubmitting(true);
    try {
      await addDoc(collection(db, "challenges"), {
        fromUid: me.uid,
        toUid,
        proposedDate: new Date(when).toISOString(),
        note,
        status: "pending",
        createdAt: new Date().toISOString(),
      });
      setWhen("");
      setNote("");
    } finally {
      setSubmitting(false);
    }
  }

  if (opponents.length === 0) {
    return (
      <EmptyState
        title="Todavía estás solo aquí"
        description={
          me.isAdmin
            ? "Invita al menos a un amigo más para poder retarlo."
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
    <form
      onSubmit={submit}
      className="flex flex-col gap-3 rounded-2xl border border-border-line bg-surface p-4"
    >
      <p className="font-display text-lg font-bold uppercase tracking-tight">Proponer partido</p>
      <select
        value={toUid}
        onChange={(e) => setToUid(e.target.value)}
        className="rounded-lg border border-border-line bg-transparent px-3 py-2 text-sm"
      >
        {opponents.map((o) => (
          <option key={o.uid} value={o.uid}>
            {o.name}
          </option>
        ))}
      </select>
      <input
        type="datetime-local"
        value={when}
        onChange={(e) => setWhen(e.target.value)}
        required
        className="rounded-lg border border-border-line bg-transparent px-3 py-2 text-sm"
      />
      <input
        type="text"
        placeholder="Nota (opcional): pista, hora alternativa…"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        className="rounded-lg border border-border-line bg-transparent px-3 py-2 text-sm"
      />
      <button
        type="submit"
        disabled={submitting}
        className="self-start rounded-full bg-clay px-4 py-2 text-sm font-semibold text-chalk disabled:opacity-50"
      >
        Enviar reto
      </button>
    </form>
  );
}

function ChallengeRow({ challenge, me, opponent }: { challenge: Challenge; me: UserProfile; opponent?: UserProfile }) {
  const iSent = challenge.fromUid === me.uid;

  async function setStatus(status: Challenge["status"]) {
    await updateDoc(doc(db, "challenges", challenge.id), { status });
  }

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border-line bg-surface p-4">
      <PlayerAvatar name={opponent?.name ?? "?"} avatarUrl={opponent?.avatarUrl} size={36} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm">
          {iSent ? "Retaste a " : "Te retó "}
          <span className="font-semibold">{opponent?.name ?? "alguien"}</span>
        </p>
        <p className="text-xs text-text-muted">
          {format(new Date(challenge.proposedDate), "d MMM yyyy, HH:mm", { locale: es })}
          {challenge.note ? ` · ${challenge.note}` : ""}
        </p>
      </div>
      {challenge.status === "pending" && !iSent && (
        <div className="flex gap-2">
          <button
            onClick={() => setStatus("accepted")}
            aria-label="Aceptar"
            className="rounded-full bg-ace-strong p-2 text-ink"
          >
            <Check size={16} />
          </button>
          <button
            onClick={() => setStatus("declined")}
            aria-label="Rechazar"
            className="rounded-full border border-fault p-2 text-fault"
          >
            <X size={16} />
          </button>
        </div>
      )}
      {challenge.status === "pending" && iSent && (
        <button
          onClick={() => setStatus("cancelled")}
          className="text-xs font-medium text-text-muted hover:text-fault"
        >
          Cancelar
        </button>
      )}
      {challenge.status !== "pending" && (
        <span
          className={clsx(
            "rounded-full px-2.5 py-1 text-xs font-medium",
            challenge.status === "accepted" && "bg-ace/25 text-ace-strong",
            challenge.status === "declined" && "bg-fault/15 text-fault",
            challenge.status === "cancelled" && "bg-surface-muted text-text-muted",
          )}
        >
          {STATUS_LABEL[challenge.status]}
        </span>
      )}
    </div>
  );
}

function ChallengesContent({ me }: { me: UserProfile }) {
  const { players } = useAllPlayers();
  const { challenges } = useChallengesForUser(me.uid);
  const opponents = players.filter((p) => p.uid !== me.uid);
  const playersById = useMemo(
    () => Object.fromEntries(players.map((p) => [p.uid, p])),
    [players],
  );

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-6">
      <h1 className="flex items-center gap-2 font-display text-2xl font-extrabold uppercase tracking-tight">
        <Swords size={22} className="text-clay" />
        Calendario de retos
      </h1>
      <ChallengeForm me={me} opponents={opponents} />
      <div className="flex flex-col gap-3">
        {challenges.length === 0 ? (
          <EmptyState
            title="Sin retos"
            description="Propón un partido a alguien del grupo para que lo acepte."
          />
        ) : (
          challenges.map((c) => (
            <ChallengeRow
              key={c.id}
              challenge={c}
              me={me}
              opponent={playersById[c.fromUid === me.uid ? c.toUid : c.fromUid]}
            />
          ))
        )}
      </div>
      <p className="text-xs text-text-muted">
        Cuando juguéis,{" "}
        <Link href="/matches/new" className="text-clay hover:underline">
          registra el resultado aquí
        </Link>
        .
      </p>
    </div>
  );
}

export default function ChallengesPage() {
  return <Protected>{(me) => <ChallengesContent me={me} />}</Protected>;
}
