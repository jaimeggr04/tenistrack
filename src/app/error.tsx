"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <AlertTriangle size={32} className="text-fault" />
      <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight">
        Algo se ha ido a la red
      </h1>
      <p className="text-sm text-text-muted">
        Ha ocurrido un error inesperado. Puedes reintentarlo o volver al ranking.
      </p>
      <div className="mt-2 flex gap-3">
        <button
          type="button"
          onClick={retry}
          className="rounded-full bg-clay px-5 py-2.5 text-sm font-semibold text-chalk"
        >
          Reintentar
        </button>
        <Link
          href="/dashboard"
          className="rounded-full border border-border-line px-5 py-2.5 text-sm font-semibold hover:border-clay"
        >
          Ir al ranking
        </Link>
      </div>
    </div>
  );
}
