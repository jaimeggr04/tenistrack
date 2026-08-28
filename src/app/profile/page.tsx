"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  collection,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { Protected } from "@/components/protected";
import { PlayerAvatar } from "@/components/player-avatar";
import { useAuth } from "@/lib/auth-context";
import { db } from "@/lib/firebase";
import { AVATAR_PRESETS } from "@/lib/avatar-presets";
import { fileToAvatarDataUrl } from "@/lib/resize-image";
import type { UserProfile } from "@/lib/types";

const USERNAME_PATTERN = /^[a-z0-9](?:[a-z0-9-]{1,18}[a-z0-9])?$/;

function ProfileContent({ me }: { me: UserProfile }) {
  const { signOutUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(me.name);
  const [username, setUsername] = useState(me.username);
  const [avatarUrl, setAvatarUrl] = useState(me.avatarUrl);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Selecciona un archivo de imagen.");
      return;
    }
    setError(null);
    setUploading(true);
    try {
      const dataUrl = await fileToAvatarDataUrl(file);
      setAvatarUrl(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo procesar la imagen.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setStatus(null);

    const trimmedName = name.trim();
    const normalizedUsername = username.trim().toLowerCase();

    if (!trimmedName) {
      setError("El nombre no puede estar vacío.");
      return;
    }
    if (!USERNAME_PATTERN.test(normalizedUsername)) {
      setError("El nombre de usuario debe tener 3-20 caracteres: minúsculas, números y guiones.");
      return;
    }

    setSaving(true);
    try {
      if (normalizedUsername !== me.username) {
        const clash = await getDocs(
          query(collection(db, "users"), where("username", "==", normalizedUsername)),
        );
        if (clash.docs.some((d) => d.id !== me.uid)) {
          setError("Ese nombre de usuario ya lo usa otra persona del grupo.");
          setSaving(false);
          return;
        }
      }

      await updateDoc(doc(db, "users", me.uid), {
        name: trimmedName,
        username: normalizedUsername,
        avatarUrl,
      });
      setStatus("Perfil actualizado.");
    } catch {
      setError("No se pudo guardar. Inténtalo de nuevo.");
    } finally {
      setSaving(false);
    }
  }

  const dirty =
    name.trim() !== me.name || username.trim().toLowerCase() !== me.username || avatarUrl !== me.avatarUrl;

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-6 px-4 py-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight">
          Mi perfil
        </h1>
        <Link href={`/players/${me.uid}`} className="text-sm text-clay hover:underline">
          Ver mi ficha pública
        </Link>
      </div>

      <form onSubmit={handleSave} className="flex flex-col gap-6">
        <section className="flex flex-col items-center gap-3 rounded-2xl border border-border-line bg-surface p-5">
          <PlayerAvatar name={name || me.name} avatarUrl={avatarUrl} size={88} />
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="rounded-full border border-border-line px-4 py-2 text-sm font-semibold hover:border-clay hover:text-clay disabled:opacity-50"
            >
              {uploading ? "Procesando…" : "Subir foto"}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handleFileChange(e)}
              className="hidden"
            />
          </div>

          <p className="mt-2 self-start text-xs font-semibold uppercase tracking-wide text-text-muted">
            O elige un avatar
          </p>
          <div className="grid w-full grid-cols-4 gap-2 sm:grid-cols-8">
            {AVATAR_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setAvatarUrl(preset.url)}
                aria-label={`Avatar ${preset.id}`}
                className={`overflow-hidden rounded-full border-2 transition-colors ${
                  avatarUrl === preset.url ? "border-clay" : "border-transparent hover:border-border-line"
                }`}
              >
                <PlayerAvatar name={preset.id} avatarUrl={preset.url} size={40} />
              </button>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-4 rounded-2xl border border-border-line bg-surface p-5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="name" className="text-xs font-semibold uppercase tracking-wide text-text-muted">
              Nombre
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="rounded-lg border border-border-line bg-transparent px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="username" className="text-xs font-semibold uppercase tracking-wide text-text-muted">
              Nombre de usuario
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              required
              minLength={3}
              maxLength={20}
              autoCapitalize="off"
              spellCheck={false}
              className="rounded-lg border border-border-line bg-transparent px-3 py-2 text-sm lowercase"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-text-muted">Email</span>
            <p className="text-sm text-text-muted">{me.email || "—"}</p>
          </div>
        </section>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving || uploading || !dirty}
            className="rounded-full bg-clay px-5 py-2.5 text-sm font-semibold text-chalk disabled:opacity-50"
          >
            {saving ? "Guardando…" : "Guardar cambios"}
          </button>
          {status && <p className="text-sm text-ace-strong">{status}</p>}
          {error && <p className="text-sm text-fault">{error}</p>}
        </div>
      </form>

      <button
        type="button"
        onClick={() => void signOutUser()}
        className="self-start text-sm text-text-muted hover:text-fault hover:underline"
      >
        Cerrar sesión
      </button>
    </div>
  );
}

export default function ProfilePage() {
  return <Protected>{(me) => <ProfileContent me={me} />}</Protected>;
}
