import { winProbability } from "@/lib/elo";

export function PredictionBar({
  nameA,
  ratingA,
  nameB,
  ratingB,
}: {
  nameA: string;
  ratingA: number;
  nameB: string;
  ratingB: number;
}) {
  const pA = winProbability(ratingA, ratingB);
  const pctA = Math.round(pA * 100);
  const pctB = 100 - pctA;

  return (
    <div className="w-full">
      <div className="mb-1.5 flex items-end justify-between font-display text-3xl font-extrabold tabular">
        <span className="text-clay">{pctA}%</span>
        <span className="text-accent-2">{pctB}%</span>
      </div>
      <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
        <div
          className="absolute inset-y-0 left-0 bg-clay"
          style={{ width: `${pctA}%` }}
        />
        <div
          className="absolute inset-y-0 right-0 bg-accent-2"
          style={{ width: `${pctB}%` }}
        />
        <div
          className="absolute inset-y-0 w-0.5 bg-background"
          style={{ left: `${pctA}%` }}
        />
      </div>
      <div className="mt-1.5 flex justify-between text-xs font-medium text-text-muted">
        <span className="max-w-[45%] truncate">{nameA}</span>
        <span className="max-w-[45%] truncate text-right">{nameB}</span>
      </div>
    </div>
  );
}
