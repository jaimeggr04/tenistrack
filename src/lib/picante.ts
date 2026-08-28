// "Modo picante" — auto-generated color commentary based on the scoreline.

function totalGames(sets: number[]): number {
  return sets.reduce((sum, g) => sum + g, 0);
}

export function generateComment(
  winnerName: string,
  loserName: string,
  setsWinner: number[],
  setsLoser: number[],
): string {
  const setsCount = setsWinner.length;
  const wonFirstSet = setsWinner[0] > setsLoser[0];
  const gamesWinner = totalGames(setsWinner);
  const gamesLoser = totalGames(setsLoser);
  const margin = gamesWinner - gamesLoser;

  if (!wonFirstSet && setsCount >= 2) {
    return `😱 Remontada de ${winnerName}. Iba perdiendo el primer set y se llevó el partido ante ${loserName}.`;
  }
  if (margin >= 6) {
    return `💥 Goleada de ${winnerName} sobre ${loserName}. Paliza en toda regla.`;
  }
  if (setsCount >= 3) {
    return `😅 Susto de ${winnerName}, que necesitó tres sets para doblegar a ${loserName}.`;
  }
  if (margin <= 2) {
    return `🎯 Partidazo ajustadísimo. ${winnerName} se lo arrebata a ${loserName} por la mínima.`;
  }
  return `🏆 ${winnerName} suma otra victoria ante ${loserName}.`;
}
