import { lazy } from "react";
import { MIN_PLAYERS } from "../../app/constants";
import { packAccess } from "../../engine/game-config";
import type { GameDefinition } from "../types";
import { useTodConfig } from "./config-store";
import { TOD_ID, TOD_KINDS } from "./constants";
import { TOD_ACCENT, TruthOrDareGlyph } from "./icon";

export const truthOrDareGame: GameDefinition = {
  id: TOD_ID,
  nameKey: "tod.name",
  descriptionKey: "tod.description",
  taglineKey: "tod.tagline",
  ruleKeys: ["tod.rules.1", "tod.rules.2", "tod.rules.3"],
  minPlayers: MIN_PLAYERS,
  accent: TOD_ACCENT,
  Glyph: TruthOrDareGlyph,
  acceptsKinds: TOD_KINDS,
  packs: packAccess(useTodConfig),
  SetupScreen: lazy(() => import("./setup-screen").then((module) => ({ default: module.TodSetupScreen }))),
  PlayScreen: lazy(() => import("./play-screen").then((module) => ({ default: module.TodPlayScreen }))),
};
