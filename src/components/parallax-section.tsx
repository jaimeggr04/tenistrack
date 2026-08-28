"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { UnsplashPhoto } from "@/lib/unsplash-photos";

interface ParallaxSectionProps {
  eyebrow: string;
  title: ReactNode;
  body: string;
  photo: UnsplashPhoto;
  reverse?: boolean;
}

/**
 * A scroll-scrubbed section: the photo starts small/faded and smoothly
 * expands to full size as the section crosses the middle of the viewport,
 * while the text drifts in at a slightly different pace (parallax).
 */
export function ParallaxSection({
  eyebrow,
  title,
  body,
  photo,
  reverse,
}: ParallaxSectionProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const trigger = {
        trigger: sectionRef.current,
        start: "top 90%",
        end: "top 25%",
        scrub: 0.6,
      };

      gsap.fromTo(
        imageRef.current,
        { scale: 0.6, opacity: 0.35, filter: "blur(6px)" },
        { scale: 1, opacity: 1, filter: "blur(0px)", ease: "none", scrollTrigger: trigger },
      );

      gsap.fromTo(
        textRef.current,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: { ...trigger, end: "top 45%" },
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={sectionRef}
      className={`mx-auto flex w-full max-w-5xl flex-col items-center gap-10 px-4 py-20 md:py-28 ${
        reverse ? "md:flex-row-reverse" : "md:flex-row"
      }`}
    >
      <div className="w-full max-w-xs shrink-0 md:max-w-sm">
        <div
          ref={imageRef}
          className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-border-line shadow-[0_1px_0_var(--color-border-line)] will-change-transform"
        >
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(min-width: 768px) 384px, 320px"
            className="object-cover"
          />
        </div>
        <p className="mt-2 text-xs text-text-muted">
          Foto:{" "}
          <a
            href={`https://unsplash.com/@${photo.username}?utm_source=tenistrack&utm_medium=referral`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-clay"
          >
            {photo.photographer}
          </a>{" "}
          en{" "}
          <a
            href="https://unsplash.com/?utm_source=tenistrack&utm_medium=referral"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-clay"
          >
            Unsplash
          </a>
        </p>
      </div>
      <div ref={textRef} className="flex-1 will-change-transform">
        <p className="mb-2 font-mono text-xs font-medium uppercase tracking-[0.2em] text-clay">
          {eyebrow}
        </p>
        <h2 className="font-display text-3xl font-extrabold uppercase leading-[0.95] tracking-tight sm:text-4xl">
          {title}
        </h2>
        <p className="mt-4 max-w-md text-base text-text-muted">{body}</p>
      </div>
    </div>
  );
}
