import { lazy } from "react";
import { MIN_CARD_PLAYERS } from "../../app/constants";
import { packAccess } from "../../engine/game-config";
import type { GameDefinition } from "../types";
import { useNhieConfig } from "./config-store";
import { NHIE_ID, NHIE_KINDS } from "./constants";
import { NHIE_ACCENT, NeverHaveIEverGlyph } from "./icon";

export const neverHaveIEverGame: GameDefinition = {
  id: NHIE_ID,
  nameKey: "nhie.name",
  descriptionKey: "nhie.description",
  taglineKey: "nhie.tagline",
  ruleKeys: ["nhie.rules.1", "nhie.rules.2", "nhie.rules.3"],
  minPlayers: MIN_CARD_PLAYERS,
  accent: NHIE_ACCENT,
  Glyph: NeverHaveIEverGlyph,
  loadArt: () => import("./nhie-art").then((module) => module.buildNhieArt),
  acceptsKinds: NHIE_KINDS,
  packs: packAccess(useNhieConfig),
  SetupScreen: lazy(() => import("./setup-screen").then((module) => ({ default: module.NhieSetupScreen }))),
  PlayScreen: lazy(() => import("./play-screen").then((module) => ({ default: module.NhiePlayScreen }))),
};
