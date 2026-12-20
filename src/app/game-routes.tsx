import { Navigate, useParams } from "react-router";
import { GameContext } from "../engine/game-context";
import { findGame } from "../games/registry";
import { useWakeLock } from "../engine/use-wake-lock";

export function GameSetupRoute() {
  const game = findGame(useParams().gameId);
  if (!game) return <Navigate to="/" replace />;
  return (
    <GameContext.Provider value={game}>
      <game.SetupScreen />
    </GameContext.Provider>
  );
}

export function GamePlayRoute() {
  const game = findGame(useParams().gameId);
  useWakeLock(Boolean(game));
  if (!game) return <Navigate to="/" replace />;
  return (
    <GameContext.Provider value={game}>
      <game.PlayScreen />
    </GameContext.Provider>
  );
}
