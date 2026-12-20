import { MIN_PLAYERS } from "../app/constants";
import type { Translate } from "../i18n/use-t";

export type ProblemTarget = "players" | "packs";

export const SETUP_PLAYERS_ID = "setup-players";

// Which part of setup fixes a start problem, so the start button can take the group there.
// Problems stay plain strings for the games; this matches them against the shared messages.
export function problemTarget(t: Translate, problem: string): ProblemTarget | null {
  if (problem === t("players.needMore", { min: MIN_PLAYERS })) return "players";
  if (problem === t("setup.needPacks") || problem === t("setup.noItemsAtDifficulty")) return "packs";
  return null;
}
