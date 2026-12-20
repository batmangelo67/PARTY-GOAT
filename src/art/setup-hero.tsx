import { useMemo } from "react";
import { useGameIdentity } from "../engine/in-game-context";
import { GameBadge } from "./game-badge";
import { ThreeStage, type ArtLoader } from "./three-stage";

// The 3D scene at the top of a game's setup: the game's own art, or party shapes around its badge.
export function SetupHero() {
  const identity = useGameIdentity();
  const load = useMemo<ArtLoader<undefined> | null>(() => {
    if (!identity) return null;
    const accent = identity.accent;
    return identity.loadArt ?? (() => import("./party-scene").then((module) => module.createPartyScene(accent)));
  }, [identity]);
  if (!identity || !load) return null;
  const badge = <GameBadge game={identity} size={identity.loadArt ? 64 : 76} className="pop-in" />;
  return (
    <div className="relative -mx-4 h-40">
      <ThreeStage load={load} params={undefined} className="h-full w-full" fallback={badge} />
      {!identity.loadArt && <div className="pointer-events-none absolute inset-0 flex items-center justify-center">{badge}</div>}
    </div>
  );
}
