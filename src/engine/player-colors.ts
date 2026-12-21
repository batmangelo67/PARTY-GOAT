// One colour per seat, light enough for ink text on top. As many as there can be players, so nobody has to share.
export const PLAYER_COLORS = [
  "#ff8a5c",
  "#5cc8ff",
  "#ffd447",
  "#c08bff",
  "#3ee0a6",
  "#ff7ab8",
  "#a7e34b",
  "#8aa6ff",
  "#ffb1a3",
  "#35d6cf",
  "#e6c79c",
  "#d9d4e8",
] as const;

interface Colored {
  id: string;
  color?: number;
}

function isFree(players: readonly Colored[], color: number): boolean {
  return players.every((player) => player.color !== color);
}

export function firstFreeColor(players: readonly Colored[]): number {
  const free = PLAYER_COLORS.findIndex((_, color) => isFree(players, color));
  return free === -1 ? players.length % PLAYER_COLORS.length : free;
}

// The next colour nobody else has, wrapping around; the same one when all are taken.
export function nextFreeColor(players: readonly Colored[], playerId: string): number {
  const current = players.find((player) => player.id === playerId)?.color ?? 0;
  for (let step = 1; step < PLAYER_COLORS.length; step += 1) {
    const color = (current + step) % PLAYER_COLORS.length;
    if (isFree(players, color)) return color;
  }
  return current;
}

// Rosters saved before colours existed (or restored from an old backup) get one each.
export function withColors<T extends Colored>(players: readonly T[]): T[] {
  const result: T[] = [];
  for (const player of players) {
    const taken = player.color === undefined || !isFree(result, player.color);
    result.push(taken ? { ...player, color: firstFreeColor([...players, ...result]) } : player);
  }
  return result;
}

export function colorOf(player: Colored): string {
  return PLAYER_COLORS[(player.color ?? 0) % PLAYER_COLORS.length]!;
}
