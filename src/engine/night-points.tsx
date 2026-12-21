import { useT } from "../i18n/use-t";
import { GAME_WIN_POINTS } from "./night-scores";

// Tells the group that winning a whole game also counts on the night's scoreboard.
export function NightPoints({ names }: { names: readonly string[] }) {
  const t = useT();
  if (names.length === 0) return null;
  return (
    <p className="pop-in mx-auto mt-3 w-fit rounded-full bg-accent/15 px-4 py-2 text-center text-sm font-bold text-accent">
      {t("scoreboard.nightPoints", { names: names.join(", "), points: GAME_WIN_POINTS })}
    </p>
  );
}
