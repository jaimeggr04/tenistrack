import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <p className="font-display text-6xl font-extrabold tabular text-clay">404</p>
      <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight">
        Fuera de pista
      </h1>
      <p className="text-sm text-text-muted">
        No encontramos esta página. Puede que el enlace esté roto o que el partido ya no exista.
      </p>
      <Link
        href="/dashboard"
        className="mt-2 rounded-full bg-clay px-5 py-2.5 text-sm font-semibold text-chalk"
      >
        Ir al ranking
      </Link>
    </div>
  );
}
