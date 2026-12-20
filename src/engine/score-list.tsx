import type { ReactNode } from "react";
import { usePlayersStore } from "./players-store";
import { PlayerAvatar } from "./ui";

export interface ScoreRow {
  id: string;
  name: string;
  rank: number;
  value: ReactNode;
  gained?: ReactNode;
  dimmed?: boolean;
}

const ROW_STAGGER_MS = 50;

export function ScoreList({ rows }: { rows: readonly ScoreRow[] }) {
  const players = usePlayersStore((state) => state.players);
  return (
    <ol className="flex flex-col gap-1.5">
      {rows.map((row, index) => {
        const seat = players.findIndex((player) => player.id === row.id);
        const leader = row.rank === 1 && !row.dimmed;
        return (
          <li
            key={row.id}
            style={{ animationDelay: `${index * ROW_STAGGER_MS}ms` }}
            className={`rise-in flex min-h-14 items-center gap-3 rounded-2xl px-3 ${leader ? "bg-raised ring-1 ring-accent/50" : "bg-panel"} ${row.dimmed ? "opacity-50" : ""}`}
          >
            <span className="w-5 text-center text-sm font-bold tabular-nums text-muted">{leader ? "👑" : row.rank}</span>
            {seat >= 0 && <PlayerAvatar name={row.name} seat={seat} size="sm" />}
            <span className="flex-1 truncate font-bold">{row.name}</span>
            {row.gained && <span className="pop-in font-black text-accent">{row.gained}</span>}
            <span className="text-right font-bold tabular-nums text-muted">{row.value}</span>
          </li>
        );
      })}
    </ol>
  );
}
