"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";

export function OnboardingForm() {
  const { firebaseUser, completeOnboarding, signOutUser } = useAuth();
  const [username, setUsername] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await completeOnboarding(username);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo completar el registro.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6 px-4 py-16">
      <div className="text-center">
        <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight">
          Elige tu nombre de usuario
        </h1>
        <p className="mt-2 text-sm text-text-muted">
          Hola{firebaseUser?.displayName ? `, ${firebaseUser.displayName}` : ""}. Este será tu
          identificador único en TenisTrack — es lo que un admin necesita para invitarte, así que
          debe coincidir exactamente con el que te hayan indicado.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 rounded-2xl border border-border-line bg-surface p-4"
      >
        <label htmlFor="username" className="text-xs font-semibold uppercase tracking-wide text-text-muted">
          Nombre de usuario
        </label>
        <input
          id="username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="p.ej. diego"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          required
          minLength={3}
          maxLength={20}
          className="rounded-lg border border-border-line bg-transparent px-3 py-2 text-sm lowercase"
        />
        <p className="text-xs text-text-muted">
          3-20 caracteres: minúsculas, números y guiones. Sin espacios.
        </p>
        <button
          type="submit"
          disabled={submitting || username.trim().length < 3}
          className="rounded-full bg-clay px-4 py-2.5 text-sm font-semibold text-chalk disabled:opacity-50"
        >
          {submitting ? "Comprobando…" : "Continuar"}
        </button>
        {error && <p className="text-sm text-fault">{error}</p>}
      </form>

      <button
        type="button"
        onClick={() => void signOutUser()}
        className="mx-auto text-xs text-text-muted hover:text-clay hover:underline"
      >
        Cerrar sesión y usar otra cuenta
      </button>
    </div>
  );
}
