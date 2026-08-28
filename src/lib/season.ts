// Seasons are quarterly by default (Q1 2026, Q2 2026, ...). The active season
// document in Firestore is the source of truth; these helpers only compute the
// label/id used when a fresh season needs to be created.

export function currentQuarterLabel(date = new Date()): string {
  const quarter = Math.floor(date.getMonth() / 3) + 1;
  return `Q${quarter} ${date.getFullYear()}`;
}

export function currentQuarterId(date = new Date()): string {
  const quarter = Math.floor(date.getMonth() / 3) + 1;
  return `${date.getFullYear()}-q${quarter}`;
}

export function quarterBounds(date = new Date()): { start: string; end: string } {
  const quarter = Math.floor(date.getMonth() / 3);
  const start = new Date(date.getFullYear(), quarter * 3, 1);
  const end = new Date(date.getFullYear(), quarter * 3 + 3, 0, 23, 59, 59);
  return { start: start.toISOString(), end: end.toISOString() };
}
