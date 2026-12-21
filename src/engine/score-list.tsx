import type { ReactNode } from "react";
import { PlayerAvatar } from "./player-avatar";

export interface ScoreRow {
  id: string;
  name: string;
  rank: number;
  value: ReactNode;
  // Shows the player's face next to the name; left out for teams.
  color?: number;
  gained?: ReactNode;
  dimmed?: boolean;
}

export function ScoreList({ rows }: { rows: readonly ScoreRow[] }) {
  return (
    <ol className="flex flex-col gap-1">
      {rows.map((row, index) => (
        <li
          key={row.id}
          style={{ animationDelay: `${index * 40}ms` }}
          className={`slide-in flex min-h-12 items-center gap-3 rounded-xl bg-panel px-4 ${row.dimmed ? "opacity-50" : ""}`}
        >
          <span className="w-5 text-sm font-bold tabular-nums text-muted">{row.rank}</span>
          {row.color !== undefined && <PlayerAvatar player={row} size={28} />}
          {/* Long names and values wrap; the name never gets narrower than an ordinary first name. */}
          <span className="min-w-[6.5rem] grow break-words py-1 font-bold">{row.name}</span>
          {row.gained && <span className="pop-in font-black text-accent">{row.gained}</span>}
          <span className="min-w-0 text-right tabular-nums text-muted">{row.value}</span>
        </li>
      ))}
    </ol>
  );
}
