import { MIN_PLAYERS } from "../app/constants";
import type { Translate } from "../i18n/use-t";
import type { Player } from "./players";

export type SetupStep = "players" | "packs";

export interface SetupProblem {
  step: SetupStep;
  // What the start button says instead of "Start", telling the group what to fix.
  action: string;
}

export function setupStepId(step: SetupStep): string {
  return `setup-${step}`;
}

export function playersProblem(t: Translate, players: readonly Player[]): SetupProblem | null {
  const missing = MIN_PLAYERS - players.length;
  return missing > 0 ? { step: "players", action: t("setup.cta.players", { count: missing }) } : null;
}

export function packsProblem(t: Translate, packIds: readonly string[] | null): SetupProblem | null {
  return packIds?.length ? null : { step: "packs", action: t("setup.cta.packs") };
}

export function basicSetupProblems(t: Translate, players: readonly Player[], packIds: readonly string[] | null): SetupProblem[] {
  return [playersProblem(t, players), packsProblem(t, packIds)].filter((problem) => problem !== null);
}
