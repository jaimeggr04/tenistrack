// Standard ELO rating, K-factor tuned for a small, casual friend league.
export const K_FACTOR = 32;
export const STARTING_ELO = 1200;

/** Probability that player A beats player B, given both ratings. */
export function winProbability(ratingA: number, ratingB: number): number {
  return 1 / (1 + 10 ** ((ratingB - ratingA) / 400));
}

export interface EloResult {
  eloA: number;
  eloB: number;
  delta: number;
}

/**
 * Recalculates ratings after a match.
 * `scoreA` is 1 if A won, 0 if B won (no draws in tennis).
 */
export function calculateElo(
  ratingA: number,
  ratingB: number,
  scoreA: 0 | 1,
): EloResult {
  const expectedA = winProbability(ratingA, ratingB);
  const rawDelta = K_FACTOR * (scoreA - expectedA);
  const delta = Math.round(rawDelta);
  return {
    eloA: Math.round(ratingA + delta),
    eloB: Math.round(ratingB - delta),
    delta: Math.abs(delta),
  };
}

/** Sum of sets won, used to determine the match winner and detect comebacks. */
export function setsWon(scores: number[], opponentScores: number[]): number {
  return scores.filter((s, i) => s > opponentScores[i]).length;
}

export function didWin(setsA: number[], setsB: number[]): "a" | "b" {
  return setsWon(setsA, setsB) > setsWon(setsB, setsA) ? "a" : "b";
}
