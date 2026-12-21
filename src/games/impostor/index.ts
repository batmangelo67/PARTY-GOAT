import { lazy } from "react";
import { MIN_PLAYERS } from "../../app/constants";
import { packAccess } from "../../engine/game-config";
import type { GameDefinition } from "../types";
import { useImpostorConfig } from "./config-store";
import { IMPOSTOR_ID, IMPOSTOR_KINDS } from "./constants";
import { IMPOSTOR_ACCENT, ImpostorGlyph } from "./icon";

export const impostorGame: GameDefinition = {
  id: IMPOSTOR_ID,
  nameKey: "impostor.name",
  descriptionKey: "impostor.description",
  taglineKey: "impostor.tagline",
  ruleKeys: ["impostor.rules.1", "impostor.rules.2", "impostor.rules.3"],
  minPlayers: MIN_PLAYERS,
  accent: IMPOSTOR_ACCENT,
  Glyph: ImpostorGlyph,
  loadArt: () => import("./impostor-art").then((module) => module.buildImpostorArt),
  acceptsKinds: IMPOSTOR_KINDS,
  packs: packAccess(useImpostorConfig),
  SetupScreen: lazy(() => import("./setup-screen").then((module) => ({ default: module.ImpostorSetupScreen }))),
  PlayScreen: lazy(() => import("./play-screen").then((module) => ({ default: module.ImpostorPlayScreen }))),
};
