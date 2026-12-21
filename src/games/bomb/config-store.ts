import { z } from "zod";
import { createGameConfig } from "../../engine/game-config";
import { BOMB_ID } from "./constants";
import { CATEGORY_MODES, type CategoryMode } from "./logic";

export interface BombConfig {
  categoryMode: CategoryMode;
  showExample: boolean;
  packIds: string[] | null;
}

export const useBombConfig = createGameConfig<BombConfig>(
  BOMB_ID,
  { categoryMode: "eachRound", showExample: false, packIds: null },
  { categoryMode: z.enum(CATEGORY_MODES), showExample: z.boolean() },
);
