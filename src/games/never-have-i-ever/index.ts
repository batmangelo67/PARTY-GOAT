import type { GameDefinition } from "../types";
import { NHIE_ID, NHIE_KINDS } from "./constants";
import { NhiePlayScreen } from "./play-screen";
import { NhieSetupScreen } from "./setup-screen";

export const neverHaveIEverGame: GameDefinition = {
  id: NHIE_ID,
  nameKey: "nhie.name",
  descriptionKey: "nhie.description",
  icon: "🙊",
  color: "#4fe3ff",
  loadArt: () => import("./nhie-art").then((module) => module.buildNhieArt),
  acceptsKinds: NHIE_KINDS,
  SetupScreen: NhieSetupScreen,
  PlayScreen: NhiePlayScreen,
};
