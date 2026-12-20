import * as THREE from "three";
import { eyeOpenness, hopHeight } from "./motion";
import { ART_COLORS, PARTY_COLORS } from "./palette";
import type { ArtBuilder, ArtContext } from "./stage-runtime";
import { addFloaters, addStudioLights, outline, part, stripedTexture, taperedTube, toon } from "./toon";
import { addConfettiRain } from "./confetti-rain";

const HOP_SECONDS = 0.55;
const BLINK_PERIOD = 3.7;
const BOUNCE_SPEED = 2.4;
const EAR_DROOP = 0.75;

function buildEye(side: number): THREE.Group {
  const eye = new THREE.Group();
  eye.position.set(side * 0.4, 0.14, 0.8);
  eye.rotation.y = side * 0.35;
  eye.add(outline(part(new THREE.SphereGeometry(0.25, 24, 16), toon("#ffffff"), [0, 0, 0], [1, 1.05, 0.7])));
  // Goats have sideways, letterbox pupils.
  eye.add(part(new THREE.BoxGeometry(0.22, 0.09, 0.04), new THREE.MeshBasicMaterial({ color: ART_COLORS.outline }), [0, -0.01, 0.17]));
  eye.add(part(new THREE.SphereGeometry(0.035, 8, 8), new THREE.MeshBasicMaterial({ color: "#ffffff" }), [0.06, 0.06, 0.19]));
  return eye;
}

function buildEar(side: number): THREE.Group {
  const ear = new THREE.Group();
  ear.position.set(side * 0.78, 0.2, -0.1);
  ear.rotation.z = side * -EAR_DROOP;
  const outer = outline(part(new THREE.SphereGeometry(0.5, 20, 14), toon(ART_COLORS.cream), [side * 0.32, 0, 0], [1, 0.36, 0.5]));
  const inner = part(new THREE.SphereGeometry(0.36, 16, 12), toon(ART_COLORS.blush), [side * 0.36, -0.01, 0.1], [1, 0.26, 0.3]);
  ear.add(outer, inner);
  return ear;
}

function buildHorn(side: number): THREE.Mesh {
  const points = [
    new THREE.Vector3(side * 0.32, 0.62, -0.1),
    new THREE.Vector3(side * 0.5, 1.05, -0.3),
    new THREE.Vector3(side * 0.78, 1.25, -0.7),
    new THREE.Vector3(side * 1.0, 1.08, -1.05),
  ];
  return outline(new THREE.Mesh(taperedTube(points, 0.16, 0.22), toon(ART_COLORS.horn)));
}

export interface GoatParams {
  // The theme accent, so the hat matches Settings > Colour like the 2D goat's does.
  hatColor: string;
}

function buildHat(): { hat: THREE.Group; felt: THREE.MeshToonMaterial } {
  const hat = new THREE.Group();
  hat.position.set(0.12, 1.2, 0.2);
  hat.rotation.set(-0.15, 0, -0.28);
  // White and grey stripes tinted by the material colour, so one texture works for every theme.
  const felt = toon("#ffffff", { map: stripedTexture("#ffffff", "#9a9a9a", 8) });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.95, 32), felt);
  const pom = outline(part(new THREE.SphereGeometry(0.13, 16, 12), toon(ART_COLORS.pink), [0, 0.52, 0]));
  hat.add(outline(cone), pom);
  return { hat, felt };
}

function buildMuzzle(): THREE.Group {
  const muzzle = new THREE.Group();
  muzzle.add(outline(part(new THREE.SphereGeometry(0.6, 28, 20), toon(ART_COLORS.blush), [0, -0.44, 0.52], [0.86, 0.68, 0.95])));
  const nostril = new THREE.MeshBasicMaterial({ color: ART_COLORS.outline });
  for (const side of [-1, 1]) {
    muzzle.add(part(new THREE.SphereGeometry(0.06, 10, 8), nostril, [side * 0.16, -0.34, 1.07], [1.2, 0.7, 0.6]));
  }
  const smile = part(new THREE.TorusGeometry(0.14, 0.025, 8, 20, Math.PI), nostril, [0, -0.58, 1.02]);
  smile.rotation.z = Math.PI;
  muzzle.add(smile);
  return muzzle;
}

interface GoatRig {
  root: THREE.Group;
  head: THREE.Group;
  eyes: THREE.Group[];
  ears: THREE.Group[];
  hat: THREE.Group;
  felt: THREE.MeshToonMaterial;
}

function buildGoat(): GoatRig {
  const root = new THREE.Group();
  const head = new THREE.Group();
  root.add(head);
  head.add(outline(part(new THREE.SphereGeometry(1, 40, 28), toon(ART_COLORS.cream), [0, 0, 0], [0.95, 0.9, 0.9])));
  head.add(buildMuzzle());
  const beard = outline(part(new THREE.ConeGeometry(0.2, 0.55, 16), toon("#e2d6c0"), [0, -0.98, 0.62]));
  beard.rotation.x = Math.PI - 0.25;
  head.add(beard);
  const eyes = [buildEye(-1), buildEye(1)];
  const ears = [buildEar(-1), buildEar(1)];
  const { hat, felt } = buildHat();
  head.add(...eyes, ...ears, buildHorn(-1), buildHorn(1), hat);
  return { root, head, eyes, ears, hat, felt };
}

// The app mascot: a cel-shaded goat in a party hat that follows your finger and hops when tapped.
export const buildGoatArt: ArtBuilder<GoatParams> = ({ scene, pointer }: ArtContext) => {
  addStudioLights(scene);
  const goat = buildGoat();
  goat.root.position.y = -0.3;
  scene.add(goat.root);
  const updateFloaters = addFloaters(scene, { count: 9, colors: PARTY_COLORS, spreadX: 2.8, spreadY: 1.5, keepOutRadius: 1.9 });
  const updateRain = addConfettiRain(scene, { count: 46, width: 7, height: 5, depth: -2.5 });
  let hopStartedAt = -10;
  let now = 0;
  let hatColor = "";

  return {
    update: (time, delta, params) => {
      now = time;
      if (params.hatColor !== hatColor) {
        hatColor = params.hatColor;
        goat.felt.color.set(hatColor);
      }
      const hop = hopHeight(time - hopStartedAt, HOP_SECONDS);
      const bounce = Math.abs(Math.sin(time * BOUNCE_SPEED)) * 0.05;
      goat.root.position.y = -0.3 + bounce + hop * 0.45;
      goat.root.scale.set(1 + hop * 0.05, 1 - hop * 0.05, 1);
      goat.head.rotation.y = Math.sin(time * 0.6) * 0.18 + pointer.x * 0.45;
      goat.head.rotation.x = -pointer.y * 0.22 + Math.sin(time * 1.3) * 0.03;
      goat.head.rotation.z = Math.sin(time * BOUNCE_SPEED) * 0.04 + hop * 0.12;
      const openness = Math.max(eyeOpenness(time, BLINK_PERIOD), 0.08);
      goat.eyes.forEach((eye) => (eye.scale.y = openness));
      goat.ears.forEach((ear, i) => (ear.rotation.z = (i === 0 ? 1 : -1) * (EAR_DROOP + Math.sin(time * BOUNCE_SPEED * 2) * 0.06 + hop * 0.4)));
      goat.hat.rotation.z = -0.28 + Math.sin(time * 1.7) * 0.06 - hop * 0.25;
      updateFloaters(time);
      updateRain(time, delta);
    },
    tap: () => {
      if (now - hopStartedAt > HOP_SECONDS) hopStartedAt = now;
    },
  };
};
