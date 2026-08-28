export interface BadgeDef {
  id: string;
  label: string;
  description: string;
  emoji: string;
}

export const BADGES: Record<string, BadgeDef> = {
  debut: {
    id: "debut",
    label: "Debut",
    description: "Jugó su primer partido oficial.",
    emoji: "🎾",
  },
  "win-streak-3": {
    id: "win-streak-3",
    label: "Racha de 3",
    description: "3 victorias seguidas.",
    emoji: "🔥",
  },
  "win-streak-5": {
    id: "win-streak-5",
    label: "Imparable",
    description: "5 victorias seguidas.",
    emoji: "⚡",
  },
  "giant-killer": {
    id: "giant-killer",
    label: "Giant Killer",
    description: "Ganó a un rival con +200 de ELO.",
    emoji: "🗡️",
  },
  comeback: {
    id: "comeback",
    label: "Comeback",
    description: "Remontó un partido tras perder el primer set.",
    emoji: "🌪️",
  },
  centurion: {
    id: "centurion",
    label: "Centurión",
    description: "Alcanzó 50 partidos jugados.",
    emoji: "🏛️",
  },
};

export interface BadgeEvalInput {
  winnerMatchesPlayed: number;
  winnerStreakAfterWin: number;
  winnerEloBefore: number;
  loserEloBefore: number;
  setsWinner: number[];
  setsLoser: number[];
  alreadyOwned: string[];
}

/** Evaluates which new badges the winner of a confirmed match unlocks. */
export function evaluateNewBadges(input: BadgeEvalInput): string[] {
  const earned: string[] = [];
  const has = (id: string) =>
    input.alreadyOwned.includes(id) || earned.includes(id);

  if (input.winnerMatchesPlayed === 1 && !has("debut")) earned.push("debut");

  if (input.winnerStreakAfterWin >= 5 && !has("win-streak-5")) {
    earned.push("win-streak-5");
  } else if (input.winnerStreakAfterWin >= 3 && !has("win-streak-3")) {
    earned.push("win-streak-3");
  }

  if (input.winnerEloBefore - input.loserEloBefore <= -200 && !has("giant-killer")) {
    earned.push("giant-killer");
  }

  if (
    input.setsWinner.length > 0 &&
    input.setsWinner[0] < input.setsLoser[0] &&
    !has("comeback")
  ) {
    earned.push("comeback");
  }

  if (input.winnerMatchesPlayed >= 50 && !has("centurion")) {
    earned.push("centurion");
  }

  return earned;
}
