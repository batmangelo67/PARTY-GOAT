import { lazy } from "react";
import { MIN_PLAYERS } from "../../app/constants";
import { packAccess } from "../../engine/game-config";
import type { GameDefinition } from "../types";
import { useBombConfig } from "./config-store";
import { BOMB_ID, BOMB_KINDS } from "./constants";
import { BOMB_ACCENT, BombGlyph } from "./icon";

export const bombGame: GameDefinition = {
  id: BOMB_ID,
  nameKey: "bomb.name",
  descriptionKey: "bomb.description",
  taglineKey: "bomb.tagline",
  ruleKeys: ["bomb.rules.1", "bomb.rules.2", "bomb.rules.3"],
  minPlayers: MIN_PLAYERS,
  accent: BOMB_ACCENT,
  Glyph: BombGlyph,
  loadArt: () => import("./bomb-art").then((module) => module.buildBombHeroArt),
  acceptsKinds: BOMB_KINDS,
  packs: packAccess(useBombConfig),
  SetupScreen: lazy(() => import("./setup-screen").then((module) => ({ default: module.BombSetupScreen }))),
  PlayScreen: lazy(() => import("./play-screen").then((module) => ({ default: module.BombPlayScreen }))),
};
