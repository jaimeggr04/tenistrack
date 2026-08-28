import clsx from "clsx";
import type { Surface } from "@/lib/types";

const LABELS: Record<Surface, string> = {
  clay: "Tierra batida",
  hard: "Pista dura",
  grass: "Hierba",
  indoor: "Pista cubierta",
};

const DOT: Record<Surface, string> = {
  clay: "bg-clay",
  hard: "bg-court",
  grass: "bg-ace",
  indoor: "bg-text-muted",
};

export function SurfacePill({ surface }: { surface: Surface | null }) {
  if (!surface) return null;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border-line px-2.5 py-0.5 text-xs font-medium text-text-muted">
      <span className={clsx("h-1.5 w-1.5 rounded-full", DOT[surface])} />
      {LABELS[surface]}
    </span>
  );
}
