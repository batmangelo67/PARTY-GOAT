import type { GameDefinition } from "../types";
import { IMPOSTOR_ID, IMPOSTOR_KINDS } from "./constants";
import { ImpostorPlayScreen } from "./play-screen";
import { ImpostorSetupScreen } from "./setup-screen";

export const impostorGame: GameDefinition = {
  id: IMPOSTOR_ID,
  nameKey: "impostor.name",
  descriptionKey: "impostor.description",
  icon: "🕵️",
  color: "#9b8cff",
  loadArt: () => import("./impostor-art").then((module) => module.buildImpostorArt),
  acceptsKinds: IMPOSTOR_KINDS,
  SetupScreen: ImpostorSetupScreen,
  PlayScreen: ImpostorPlayScreen,
};
