import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { easeInOutCubic } from "../../art/motion";
import { ART_COLORS, PARTY_COLORS } from "../../art/palette";
import type { ArtBuilder, ArtContext } from "../../art/stage-runtime";
import { addFloaters, addStudioLights, outline, part, toon } from "../../art/toon";

const FLIP_PERIOD = 3.6;
const FLIP_SECONDS = 0.8;
const CARD_COLORS = [ART_COLORS.cyan, ART_COLORS.pink, ART_COLORS.lime] as const;

function emblem(index: number): THREE.BufferGeometry {
  if (index === 0) return new THREE.TorusGeometry(0.2, 0.07, 10, 24);
  if (index === 1) return new THREE.OctahedronGeometry(0.22, 0);
  return new THREE.SphereGeometry(0.2, 16, 12);
}

function buildCard(color: string, index: number): THREE.Group {
  const card = new THREE.Group();
  const face = outline(new THREE.Mesh(new RoundedBoxGeometry(1.05, 1.5, 0.07, 4, 0.1), toon(color)));
  const badge = part(emblem(index), toon(ART_COLORS.ink), [0, 0.12, 0.08]);
  const line = part(new THREE.BoxGeometry(0.6, 0.06, 0.02), toon(ART_COLORS.ink), [0, -0.38, 0.045]);
  card.add(face, badge, line);
  // Rotate around the bottom edge so the fan opens from the hand.
  card.children.forEach((child) => (child.position.y += 0.75));
  return card;
}

// A fan of prompt cards that breathes open and closed, with the front card flipping now and then.
export const buildNhieArt: ArtBuilder<undefined> = ({ scene, pointer }: ArtContext) => {
  addStudioLights(scene);
  const fan = new THREE.Group();
  fan.position.y = -1.05;
  scene.add(fan);
  const cards = CARD_COLORS.map((color, i) => {
    const card = buildCard(color, i);
    card.position.z = i * 0.09;
    fan.add(card);
    return card;
  });
  const updateFloaters = addFloaters(scene, { count: 7, colors: PARTY_COLORS, spreadX: 2.6, spreadY: 1.4, keepOutRadius: 1.9 });

  return {
    update: (time) => {
      const spread = 0.32 + Math.sin(time * 1.4) * 0.07;
      cards.forEach((card, i) => (card.rotation.z = (1 - i) * spread));
      const flip = easeInOutCubic(((time % FLIP_PERIOD) - (FLIP_PERIOD - FLIP_SECONDS)) / FLIP_SECONDS);
      cards[2]!.rotation.y = flip * Math.PI * 2;
      fan.rotation.y = pointer.x * 0.35 + Math.sin(time * 0.7) * 0.12;
      fan.position.y = -1.05 + Math.sin(time * 1.4) * 0.05;
      updateFloaters(time);
    },
  };
};
