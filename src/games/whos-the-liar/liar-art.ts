import * as THREE from "three";
import { ART_COLORS, PARTY_COLORS } from "../../art/palette";
import type { ArtBuilder, ArtContext } from "../../art/stage-runtime";
import { addFloaters, addStudioLights, outline, part, toon } from "../../art/toon";

const DOT_SPACING = 0.32;

function buildBubble(color: string, side: number): { bubble: THREE.Group; dots: THREE.Mesh[] } {
  const bubble = new THREE.Group();
  const material = toon(color);
  bubble.add(outline(part(new THREE.SphereGeometry(1, 32, 20), material, [0, 0, 0], [1, 0.68, 0.42])));
  const tail = outline(part(new THREE.ConeGeometry(0.2, 0.5, 16), material, [side * -0.45, -0.66, 0]));
  tail.rotation.z = Math.PI + side * -0.5;
  bubble.add(tail);
  const ink = toon(ART_COLORS.ink);
  const dots = [-1, 0, 1].map((slot) => part(new THREE.SphereGeometry(0.11, 14, 10), ink, [slot * DOT_SPACING, 0, 0.42]));
  bubble.add(...dots);
  return { bubble, dots };
}

// Two speech bubbles taking turns: the honest one bobs calmly, the other one fidgets.
export const buildLiarArt: ArtBuilder<undefined> = ({ scene, pointer }: ArtContext) => {
  addStudioLights(scene);
  const honest = buildBubble(ART_COLORS.orange, -1);
  const liar = buildBubble(ART_COLORS.pink, 1);
  honest.bubble.position.set(-0.95, 0.3, 0);
  liar.bubble.position.set(0.95, -0.35, 0.2);
  honest.bubble.scale.setScalar(0.9);
  liar.bubble.scale.setScalar(0.9);
  scene.add(honest.bubble, liar.bubble);
  const updateFloaters = addFloaters(scene, { count: 7, colors: PARTY_COLORS, spreadX: 2.8, spreadY: 1.4, keepOutRadius: 2 });

  return {
    update: (time) => {
      honest.bubble.position.y = 0.3 + Math.sin(time * 1.6) * 0.1;
      honest.bubble.rotation.z = Math.sin(time * 1.6) * 0.05;
      liar.bubble.position.y = -0.35 + Math.sin(time * 1.6 + Math.PI) * 0.1;
      const fidget = Math.sin(time * 2.3) > 0.7 ? Math.sin(time * 38) * 0.07 : 0;
      liar.bubble.rotation.z = Math.sin(time * 1.6 + Math.PI) * 0.06 + fidget;
      honest.dots.forEach((dot, i) => (dot.position.y = Math.max(0, Math.sin(time * 5 - i * 0.7)) * 0.1));
      liar.dots.forEach((dot, i) => {
        dot.position.y = Math.max(0, Math.sin(time * 7 - i * 1.3)) * 0.12;
        dot.position.x = (i - 1) * DOT_SPACING + Math.sin(time * 3 + i) * 0.03;
      });
      scene.rotation.y = pointer.x * 0.3;
      updateFloaters(time);
    },
  };
};
