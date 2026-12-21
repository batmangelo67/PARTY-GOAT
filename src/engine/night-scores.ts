import { z } from "zod";

const HOUR_MS = 3_600_000;
// Scores belong to one night: after this long without a point the next session starts from zero.
export const NIGHT_HOURS = 12;
// What winning a whole game (not a single round) is worth on the night's scoreboard.
export const GAME_WIN_POINTS = 2;

export type Scores = Record<string, number>;

const nightSchema = z.object({ scores: z.record(z.string(), z.number()), updatedAt: z.number() });

export function addScores(scores: Readonly<Scores>, points: Readonly<Scores>): Scores {
  const next = { ...scores };
  for (const [id, value] of Object.entries(points)) next[id] = (next[id] ?? 0) + value;
  return next;
}

export function readNightScores(stored: unknown, now: number): Scores {
  const parsed = nightSchema.safeParse(stored);
  if (!parsed.success || now - parsed.data.updatedAt > NIGHT_HOURS * HOUR_MS) return {};
  return parsed.data.scores;
}

// Everyone in first place, or nobody when the whole table is level: a tie of all is not a win.
export function winnerIds(ranking: readonly { player: { id: string }; rank: number }[]): string[] {
  const first = ranking.filter((row) => row.rank === 1);
  return first.length === ranking.length ? [] : first.map((row) => row.player.id);
}

export function winPoints(ids: readonly string[]): Scores {
  return Object.fromEntries(ids.map((id) => [id, GAME_WIN_POINTS]));
}

// The players in the lead tonight; empty until someone has a point.
export function leaders<T extends { id: string }>(players: readonly T[], scores: Readonly<Scores>): { players: T[]; points: number } {
  const points = Math.max(0, ...players.map((player) => scores[player.id] ?? 0));
  return { points, players: points > 0 ? players.filter((player) => scores[player.id] === points) : [] };
}
