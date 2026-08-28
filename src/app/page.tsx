"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Flame, TrendingUp } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useAuth } from "@/lib/auth-context";
import { SignInButtons } from "@/components/sign-in-buttons";
import { ParallaxSection } from "@/components/parallax-section";
import { ballPhoto, courtPhoto, actionPhoto } from "@/lib/unsplash-photos";

export default function LandingPage() {
  const { firebaseUser, loading } = useAuth();
  const router = useRouter();
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loading && firebaseUser) router.replace("/dashboard");
  }, [loading, firebaseUser, router]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      // Hero card drifts slightly slower than the page, a light parallax
      // that reads as depth without fighting the fixed header.
      gsap.to(cardRef.current, {
        y: 60,
        ease: "none",
        scrollTrigger: { trigger: cardRef.current, start: "top top", end: "bottom top", scrub: true },
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <div className="flex flex-1 flex-col overflow-x-clip">
      <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center gap-10 px-4 py-14 md:flex-row md:py-24">
        <div className="flex-1">
          <p className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.2em] text-clay">
            Grupo cerrado · Solo invitados
          </p>
          <h1 className="font-display text-5xl font-extrabold uppercase leading-[0.95] tracking-tight sm:text-6xl">
            El marcador
            <br />
            de <span className="text-clay">vuestras</span>
            <br />
            <span className="text-accent-2">rivalidades</span>
          </h1>
          <p className="mt-5 max-w-md text-base text-text-muted">
            Registrad los partidos entre amigos, dejad que el ELO decida quién manda de
            verdad y descubrid quién le tiene ganas a quién con el cara a cara.
          </p>
          <div className="mt-7">
            <SignInButtons variant="hero" />
          </div>
        </div>

        <div ref={cardRef} className="w-full flex-1 max-w-sm will-change-transform">
          <div className="rounded-2xl border border-border-line bg-surface p-5 shadow-[0_1px_0_var(--color-border-line)]">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-lg font-bold uppercase tracking-tight">
                Ranking
              </span>
              <span className="font-mono text-xs text-text-muted">Q3 2026</span>
            </div>
            {[
              { name: "Marta", elo: 1487, streak: 4 },
              { name: "Diego", elo: 1412, streak: 0 },
              { name: "Laia", elo: 1355, streak: 2 },
            ].map((p, i) => (
              <div
                key={p.name}
                className="flex items-center gap-3 border-b border-border-line py-2.5 last:border-b-0"
              >
                <span
                  className={`w-5 font-display text-lg font-extrabold tabular ${i === 0 ? "text-clay" : "text-text-muted"}`}
                >
                  {i + 1}
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-court font-mono text-[10px] font-semibold text-chalk">
                  {p.name.slice(0, 2).toUpperCase()}
                </span>
                <span className="flex-1 text-sm font-medium">{p.name}</span>
                {p.streak >= 2 && (
                  <span className="flex items-center gap-0.5 text-xs font-semibold text-clay">
                    <Flame size={13} /> {p.streak}
                  </span>
                )}
                <span className="font-mono text-base font-semibold tabular">{p.elo}</span>
              </div>
            ))}
            <div className="mt-3 flex items-center gap-1.5 text-xs text-ace-strong">
              <TrendingUp size={13} /> +18 ELO tras el último partido
            </div>
          </div>
        </div>
      </section>

      <div className="court-rule" />

      <ParallaxSection
        eyebrow="Cómo funciona · 01"
        title={
          <>
            El <span className="text-clay">ELO</span> decide, no la memoria
          </>
        }
        body="Cada partido confirmado recalcula el ranking al instante. Antes de jugar, ve el porcentaje de probabilidad de victoria según el ELO de cada uno — para saber si te la juegas o vas sobre seguro."
        photo={ballPhoto}
      />

      <ParallaxSection
        eyebrow="Cómo funciona · 02"
        title={
          <>
            Retad y llevad la cuenta <span className="text-accent-2">cara a cara</span>
          </>
        }
        body="Proponed partido con fecha y hora desde el calendario de retos. Cada rivalidad tiene su propia página con el historial completo de quién le gana a quién."
        photo={courtPhoto}
        reverse
      />

      <ParallaxSection
        eyebrow="Cómo funciona · 03"
        title={
          <>
            Rachas, remontadas y <span className="text-clay">giant killers</span>
          </>
        }
        body="El sistema detecta solo las rachas de victorias, las remontadas tras perder el primer set y las veces que tumbas a alguien muy por encima de tu nivel — y te lo cuenta con comentarios en modo picante."
        photo={actionPhoto}
      />

      <section className="mx-auto flex w-full max-w-5xl flex-col items-center gap-4 px-4 py-20 text-center">
        <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
          Reunid al grupo, empezad la temporada
        </h2>
        <p className="max-w-md text-text-muted">
          Solo entra quien invitéis. Sin anuncios, sin límites, sin coste.
        </p>
        <div className="mt-3">
          <SignInButtons variant="hero" />
        </div>
      </section>
    </div>
  );
}
