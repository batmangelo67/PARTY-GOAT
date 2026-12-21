import { shuffle } from "../engine/random";

const SPIN_STEPS = 14;
const FASTEST_MS = 60;
const SLOWEST_MS = 320;

// Pauses between flashes: quick at first, slowing down like a wheel.
export function spinDelays(): number[] {
  return Array.from({ length: SPIN_STEPS - 1 }, (_, step) => {
    const progress = step / (SPIN_STEPS - 2);
    return Math.round(FASTEST_MS + (SLOWEST_MS - FASTEST_MS) * progress ** 2);
  });
}

// The games flashed one after another; the last one is the pick. Never the same game twice in a row,
// and never the one just offered when there is another.
export function spinSequence<T>(games: readonly T[], previous?: T): T[] {
  if (games.length === 0) return [];
  const mixed = shuffle(games);
  if (mixed.length === 1) return mixed;
  if (mixed[0] === previous) mixed.push(mixed.shift()!);
  const winner = mixed[0]!;
  const others = mixed.slice(1);
  const sequence = Array.from({ length: SPIN_STEPS - 1 }, (_, step) => mixed[(step + 1) % mixed.length]!);
  if (sequence.at(-1) === winner) sequence[sequence.length - 1] = others.find((game) => game !== sequence.at(-2)) ?? others[0]!;
  return [...sequence, winner];
}

// Games the current table is big enough for; with nobody added yet, any game.
export function playableGames<T extends { minPlayers: number }>(games: readonly T[], playerCount: number): T[] {
  return playerCount === 0 ? [...games] : games.filter((game) => game.minPlayers <= playerCount);
}
