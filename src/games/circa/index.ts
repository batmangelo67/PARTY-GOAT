import { lazy } from "react";
import { MIN_PLAYERS } from "../../app/constants";
import { packAccess } from "../../engine/game-config";
import type { GameDefinition } from "../types";
import { useCircaConfig } from "./config-store";
import { CIRCA_ID, CIRCA_KINDS } from "./constants";
import { CIRCA_ACCENT, CircaGlyph } from "./icon";

export const circaGame: GameDefinition = {
  id: CIRCA_ID,
  nameKey: "circa.name",
  descriptionKey: "circa.description",
  taglineKey: "circa.tagline",
  ruleKeys: ["circa.rules.1", "circa.rules.2", "circa.rules.3"],
  minPlayers: MIN_PLAYERS,
  accent: CIRCA_ACCENT,
  Glyph: CircaGlyph,
  acceptsKinds: CIRCA_KINDS,
  packs: packAccess(useCircaConfig),
  SetupScreen: lazy(() => import("./setup-screen").then((module) => ({ default: module.CircaSetupScreen }))),
  PlayScreen: lazy(() => import("./play-screen").then((module) => ({ default: module.CircaPlayScreen }))),
};
