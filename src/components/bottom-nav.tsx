"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, PlusCircle, Swords, Trophy } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import clsx from "clsx";

const ITEMS = [
  { href: "/dashboard", label: "Ranking", icon: LayoutGrid },
  { href: "/challenges", label: "Retos", icon: Swords },
  { href: "/matches/new", label: "Partido", icon: PlusCircle },
  { href: "/seasons", label: "Temporadas", icon: Trophy },
];

export function BottomNav() {
  const pathname = usePathname();
  const { profile } = useAuth();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      aria-label="Navegación principal"
    >
      <div className="mx-auto grid max-w-5xl grid-cols-4">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/dashboard"
              ? pathname === "/dashboard" || pathname.startsWith(`/players/${profile?.uid}`)
              : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                "flex flex-col items-center gap-1 py-2.5 text-xs font-medium transition-colors",
                active ? "text-clay" : "text-text-muted",
              )}
            >
              <Icon size={20} strokeWidth={active ? 2.5 : 2} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
