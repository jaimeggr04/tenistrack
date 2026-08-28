"use client";

import { useMemo } from "react";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { Match } from "@/lib/types";
import { STARTING_ELO } from "@/lib/elo";

export function EloChart({
  matches,
  uid,
}: {
  matches: Match[];
  uid: string;
}) {
  const data = useMemo(() => {
    const confirmed = matches
      .filter((m) => m.status === "confirmed")
      .sort((a, b) => (a.date < b.date ? -1 : 1));

    const points = confirmed.map((m) => ({
      date: m.date,
      elo: m.playerA === uid ? m.eloAAfter! : m.eloBAfter!,
    }));

    return [{ date: confirmed[0]?.date ?? new Date().toISOString(), elo: STARTING_ELO }, ...points];
  }, [matches, uid]);

  if (data.length < 2) {
    return (
      <p className="text-sm text-text-muted">
        Aún no hay suficientes partidos confirmados para ver la evolución.
      </p>
    );
  }

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <XAxis
            dataKey="date"
            tickFormatter={(d: string) => format(new Date(d), "d MMM", { locale: es })}
            tick={{ fontSize: 11, fill: "var(--color-text-muted)" }}
            axisLine={{ stroke: "var(--color-border-line)" }}
            tickLine={false}
            minTickGap={24}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "var(--color-text-muted)" }}
            axisLine={false}
            tickLine={false}
            width={36}
            domain={["dataMin - 30", "dataMax + 30"]}
          />
          <Tooltip
            contentStyle={{
              background: "var(--color-surface)",
              border: "1px solid var(--color-border-line)",
              borderRadius: 8,
              fontSize: 12,
            }}
            labelFormatter={(label) => format(new Date(String(label)), "d MMM yyyy", { locale: es })}
            formatter={(value) => [String(value), "ELO"]}
          />
          <Line
            type="monotone"
            dataKey="elo"
            stroke="var(--color-clay)"
            strokeWidth={2.5}
            dot={{ r: 2.5, fill: "var(--color-clay)" }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
