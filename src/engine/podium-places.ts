export const PODIUM_PLACES = 3;

interface Ranked {
  rank: number;
}

// The top three in stage order: second on the left, first in the middle, third on the right.
// No podium for fewer than three players or when nobody stands out.
export function podiumOrder<T extends Ranked>(rows: readonly T[]): T[] {
  if (rows.length < PODIUM_PLACES || rows.every((row) => row.rank === 1)) return [];
  const [first, second, third] = rows;
  return [second!, first!, third!];
}
