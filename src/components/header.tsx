"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { ThemeToggle } from "@/components/theme-toggle";
import { BottomNav } from "@/components/bottom-nav";
import { SignInButtons } from "@/components/sign-in-buttons";
import { PlayerAvatar } from "@/components/player-avatar";
import { LogOut } from "lucide-react";

export function Header() {
  const { firebaseUser, profile, loading, error, signOutUser } = useAuth();

  return (
    <>
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <Link href={firebaseUser ? "/dashboard" : "/"} className="group flex items-center gap-2">
            <span className="relative inline-block h-3 w-3 rounded-full bg-ace" />
            <span className="font-display text-2xl font-extrabold uppercase tracking-tight text-foreground">
              Tenis<span className="text-clay">Track</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-6 font-sans text-sm font-medium text-text-muted md:flex">
            {firebaseUser && profile && (
              <>
                <Link href="/dashboard" className="hover:text-clay">
                  Ranking
                </Link>
                <Link href="/matches/new" className="hover:text-clay">
                  Nuevo partido
                </Link>
                <Link href="/challenges" className="hover:text-clay">
                  Retos
                </Link>
                <Link href="/seasons" className="hover:text-clay">
                  Temporadas
                </Link>
                {profile?.isAdmin && (
                  <Link href="/admin" className="hover:text-clay">
                    Admin
                  </Link>
                )}
              </>
            )}
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            {!loading && !firebaseUser && <SignInButtons />}
            {firebaseUser && profile && (
              <div className="flex items-center gap-2">
                <Link href="/profile" className="flex items-center gap-2">
                  <PlayerAvatar name={profile.name} avatarUrl={profile.avatarUrl} size={32} />
                </Link>
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  aria-label="Cerrar sesión"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-line text-text-muted hover:border-fault hover:text-fault"
                >
                  <LogOut size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="court-rule" />
        {error && (
          <p className="bg-fault px-4 py-2 text-center text-sm font-medium text-chalk">
            {error}
          </p>
        )}
      </header>
      {firebaseUser && profile && <BottomNav />}
    </>
  );
}
