import { createContext, useContext } from "react";
import type { GameDefinition } from "../games/types";

export const GameContext = createContext<GameDefinition | null>(null);

// The game whose setup or play screen is showing. Provided by the game routes.
export function useCurrentGame(): GameDefinition {
  const game = useContext(GameContext);
  if (!game) throw new Error("❌ Game screen opened outside its route — useCurrentGame needs GameContext — open the game from the home screen.");
  return game;
}
