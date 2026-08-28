"use client";

import { useEffect, useState } from "react";
import { Protected } from "@/components/protected";
import { authFetch, ApiError } from "@/lib/api-client";
import type { UserProfile } from "@/lib/types";

interface AllowlistEntry {
  id: string;
  addedAt: string;
  claimedBy?: string | null;
}

function AdminContent({ me }: { me: UserProfile }) {
  const [username, setUsername] = useState("");
  const [entries, setEntries] = useState<AllowlistEntry[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadEntries() {
    try {
      const res = await authFetch<{ entries: AllowlistEntry[] }>(
        "/api/allowlist",
        undefined,
        "GET",
      );
      setEntries(res.entries);
    } catch {
      // silent — the invite form still works even if listing fails
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot admin-only fetch on mount, not a derived-value effect
    void loadEntries();
  }, []);

  async function invite(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setStatus(null);
    try {
      await authFetch("/api/allowlist", { username });
      setStatus(`Invitado. Dile a esa persona que inicie sesión y elija el nombre de usuario "${username}".`);
      setUsername("");
      void loadEntries();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo invitar.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!me.isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="font-display text-xl font-bold uppercase">Solo para admins</p>
        <p className="mt-2 text-sm text-text-muted">
          Pide a un admin del grupo que te dé permisos si crees que deberías tenerlos.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-6">
      <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight">
        Administración
      </h1>

      <form
        onSubmit={invite}
        className="flex flex-col gap-3 rounded-2xl border border-border-line bg-surface p-4"
      >
        <p className="font-display text-lg font-bold uppercase tracking-tight">
          Invitar jugador
        </p>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value.toLowerCase())}
          placeholder="Nombre de usuario a invitar"
          autoCapitalize="off"
          spellCheck={false}
          required
          minLength={3}
          maxLength={20}
          className="rounded-lg border border-border-line bg-transparent px-3 py-2 text-sm lowercase"
        />
        <p className="text-xs text-text-muted">
          Dile a la persona que inicie sesión con GitHub o Google y que elija exactamente este
          nombre de usuario al registrarse.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="self-start rounded-full bg-clay px-4 py-2 text-sm font-semibold text-chalk disabled:opacity-50"
        >
          Invitar
        </button>
        {status && <p className="text-sm text-ace-strong">{status}</p>}
        {error && <p className="text-sm text-fault">{error}</p>}
      </form>

      <section>
        <h2 className="mb-2 font-display text-lg font-bold uppercase tracking-tight">
          Invitados
        </h2>
        <ul className="flex flex-col gap-1.5 text-sm">
          {entries.map((e) => (
            <li
              key={e.id}
              className="flex items-center justify-between rounded-lg border border-border-line px-3 py-2 font-mono text-xs"
            >
              <span>{e.id}</span>
              <span className={e.claimedBy ? "text-ace-strong" : "text-text-muted"}>
                {e.claimedBy ? "Registrado" : "Pendiente"}
              </span>
            </li>
          ))}
          {entries.length === 0 && (
            <li className="text-text-muted">Nadie invitado todavía (o no se pudo cargar).</li>
          )}
        </ul>
      </section>

      <p className="text-xs text-text-muted">
        Para reiniciar el ranking al empezar una temporada, ve a{" "}
        <a href="/seasons" className="text-clay hover:underline">
          Temporadas
        </a>
        .
      </p>
    </div>
  );
}

export default function AdminPage() {
  return <Protected>{(me) => <AdminContent me={me} />}</Protected>;
}
