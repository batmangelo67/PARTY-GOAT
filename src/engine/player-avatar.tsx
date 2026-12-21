import type { Player } from "./players";
import { colorOf } from "./player-colors";

interface PlayerAvatarProps {
  player: Pick<Player, "id" | "name" | "color">;
  size?: number;
  className?: string;
}

const LETTER_SHARE = 0.48;

// A player's initial on their own colour: the same face on every list, vote and podium.
export function PlayerAvatar({ player, size = 36, className = "" }: PlayerAvatarProps) {
  const initial = [...player.name][0]?.toUpperCase() ?? "?";
  return (
    <span
      aria-hidden
      className={`inline-grid shrink-0 place-items-center rounded-full font-black leading-none text-ink ${className}`}
      style={{ backgroundColor: colorOf(player), width: size, height: size, fontSize: size * LETTER_SHARE }}
    >
      {initial}
    </span>
  );
}

// Overlapping faces for a one-line summary of who is playing.
export function AvatarStack({ players, max = 6 }: { players: readonly Player[]; max?: number }) {
  const extra = players.length - max;
  return (
    <span aria-hidden className="flex items-center">
      {players.slice(0, max).map((player, index) => (
        <PlayerAvatar key={player.id} player={player} size={32} className={`ring-2 ring-panel ${index > 0 ? "-ml-2" : ""}`} />
      ))}
      {extra > 0 && <span className="ml-1 text-sm font-bold text-muted">+{extra}</span>}
    </span>
  );
}
