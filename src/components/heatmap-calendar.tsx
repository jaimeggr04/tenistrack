"use client";

import { useMemo } from "react";
import {
  addDays,
  eachWeekOfInterval,
  format,
  isSameDay,
  startOfWeek,
  subWeeks,
} from "date-fns";
import { es } from "date-fns/locale";
import clsx from "clsx";
import type { Match } from "@/lib/types";

const WEEKS = 52;
const DAY_LABELS = ["L", "", "X", "", "V", "", "D"];

function intensity(count: number): string {
  if (count <= 0) return "bg-surface-muted";
  if (count === 1) return "bg-ace/40";
  if (count === 2) return "bg-ace/70";
  return "bg-ace-strong";
}

export function HeatmapCalendar({ matches }: { matches: Match[] }) {
  const { weeks, total } = useMemo(() => {
    const today = new Date();
    const start = startOfWeek(subWeeks(today, WEEKS - 1), { weekStartsOn: 1 });
    const weekStarts = eachWeekOfInterval(
      { start, end: today },
      { weekStartsOn: 1 },
    );

    const countsByDay = new Map<string, number>();
    for (const m of matches) {
      const key = m.date.slice(0, 10);
      countsByDay.set(key, (countsByDay.get(key) ?? 0) + 1);
    }

    const weeks = weekStarts.map((weekStart) =>
      Array.from({ length: 7 }, (_, i) => {
        const day = addDays(weekStart, i);
        const key = format(day, "yyyy-MM-dd");
        return { day, count: countsByDay.get(key) ?? 0 };
      }),
    );

    return { weeks, total: matches.length };
  }, [matches]);

  return (
    <div>
      <div className="overflow-x-auto pb-2">
        <div className="flex gap-1" style={{ minWidth: WEEKS * 13 }}>
          <div className="mr-1 flex flex-col gap-1">
            {DAY_LABELS.map((label, i) => (
              <span
                key={i}
                className="flex h-3 w-3 items-center text-[9px] leading-none text-text-muted"
              >
                {label}
              </span>
            ))}
          </div>
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1">
              {week.map(({ day, count }, di) => (
                <div
                  key={di}
                  title={`${format(day, "d MMM yyyy", { locale: es })}: ${count} partido${count === 1 ? "" : "s"}`}
                  className={clsx(
                    "h-3 w-3 rounded-[2px]",
                    isSameDay(day, new Date()) && "ring-1 ring-clay",
                    intensity(count),
                  )}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <p className="mt-1 text-xs text-text-muted">
        {total} partido{total === 1 ? "" : "s"} confirmado{total === 1 ? "" : "s"} en las últimas {WEEKS} semanas
      </p>
    </div>
  );
}
