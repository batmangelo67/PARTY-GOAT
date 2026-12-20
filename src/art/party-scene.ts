import { addConfettiRain } from "./confetti-rain";
import type { ArtBuilder } from "./stage-runtime";
import { addFloaters, addStudioLights } from "./toon";

const WHITE = "#f4f1ea";

// Shared hero for games without their own 3D art: party shapes in the game's colour orbiting
// an empty middle, where the setup screen places the game's badge.
export function createPartyScene(accent: string): ArtBuilder<undefined> {
  return ({ scene, pointer }) => {
    addStudioLights(scene);
    const updateFloaters = addFloaters(scene, { count: 10, colors: [accent, WHITE, accent], spreadX: 2.6, spreadY: 1.5, keepOutRadius: 1.4 });
    const updateRain = addConfettiRain(scene, { count: 30, width: 7, height: 5, depth: -2.5 });
    return {
      update: (time, delta) => {
        scene.rotation.y = pointer.x * 0.25 + Math.sin(time * 0.4) * 0.08;
        updateFloaters(time);
        updateRain(time, delta);
      },
    };
  };
}
