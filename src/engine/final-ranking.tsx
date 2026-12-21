import type { Player } from "./players";
import { PlayerAvatar } from "./player-avatar";
import { podiumOrder } from "./podium-places";
import { ScoreList, type ScoreRow } from "./score-list";

const STEP_HEIGHTS: Record<number, string> = { 1: "h-28", 2: "h-20", 3: "h-14" };
const RISE_DELAY_MS: Record<number, number> = { 1: 500, 2: 250, 3: 0 };

function PodiumStep({ row }: { row: ScoreRow }) {
  const winner = row.rank === 1;
  return (
    <li className="flex min-w-0 flex-1 flex-col items-center">
      <PlayerAvatar player={row} size={winner ? 64 : 48} className={winner ? "ring-4 ring-accent" : ""} />
      <span className="mt-2 w-full truncate text-center font-black">{row.name}</span>
      <span className="mb-2 w-full break-words text-center text-sm leading-tight text-muted">{row.value}</span>
      <span
        style={{ animationDelay: `${RISE_DELAY_MS[row.rank] ?? 0}ms` }}
        className={`rise grid w-full place-items-start justify-center rounded-t-2xl pt-2 text-3xl font-black tabular-nums ${STEP_HEIGHTS[row.rank] ?? "h-14"} ${
          winner ? "bg-accent text-accent-ink" : "bg-raised text-muted"
        }`}
      >
        {row.rank}
      </span>
    </li>
  );
}

// End of a game: the top three on a podium, everyone else in the list below.
export function FinalRanking({ rows }: { rows: readonly ScoreRow[] }) {
  const podium = podiumOrder(rows);
  const rest = podium.length > 0 ? rows.filter((row) => !podium.includes(row)) : rows;
  return (
    <div className="flex flex-col gap-3">
      {podium.length > 0 && (
        <ol className="flex items-end gap-2 border-b-4 border-line">
          {podium.map((row) => (
            <PodiumStep key={row.id} row={row} />
          ))}
        </ol>
      )}
      <ScoreList rows={rest} />
    </div>
  );
}

export function playerRow(player: Player): Pick<ScoreRow, "id" | "name" | "color"> {
  return { id: player.id, name: player.name, color: player.color ?? 0 };
}
