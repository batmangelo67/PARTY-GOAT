import * as THREE from "three";
import { eyeOpenness, glance } from "../../art/motion";
import { ART_COLORS, PARTY_COLORS } from "../../art/palette";
import type { ArtBuilder, ArtContext } from "../../art/stage-runtime";
import { addFloaters, addStudioLights, outline, part, toon } from "../../art/toon";

const GLANCE_PERIOD = 3.2;

function buildHat(): THREE.Group {
  const hat = new THREE.Group();
  hat.position.set(0, 0.98, 0);
  hat.rotation.z = 0.12;
  const felt = toon("#1d1828");
  hat.add(outline(part(new THREE.CylinderGeometry(1.0, 1.0, 0.07, 40), felt)));
  hat.add(outline(part(new THREE.CylinderGeometry(0.5, 0.62, 0.55, 32), felt, [0, 0.3, 0])));
  hat.add(part(new THREE.CylinderGeometry(0.625, 0.63, 0.13, 32), toon(ART_COLORS.red), [0, 0.1, 0]));
  return hat;
}

function buildEyes(): { eyes: THREE.Group; pupils: THREE.Mesh[]; lids: THREE.Mesh[] } {
  const eyes = new THREE.Group();
  eyes.position.set(0, 0.45, 0.62);
  const ink = new THREE.MeshBasicMaterial({ color: ART_COLORS.outline });
  const lidMaterial = toon(ART_COLORS.violet);
  const pupils: THREE.Mesh[] = [];
  const lids: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    const white = outline(part(new THREE.SphereGeometry(0.2, 20, 14), toon("#ffffff"), [side * 0.26, 0, 0], [1.1, 0.8, 0.5]));
    const pupil = part(new THREE.SphereGeometry(0.08, 12, 10), ink, [side * 0.26, -0.02, 0.09], [1, 1, 0.4]);
    // Half-closed lids give the suspicious squint.
    const lid = part(new THREE.SphereGeometry(0.215, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), lidMaterial, [side * 0.26, 0.01, 0.01], [1.12, 0.6, 0.6]);
    eyes.add(white, pupil, lid);
    pupils.push(pupil);
    lids.push(lid);
  }
  return { eyes, pupils, lids };
}

// A shifty violet blob in a spy hat, glancing side to side.
export const buildImpostorArt: ArtBuilder<undefined> = ({ scene, pointer }: ArtContext) => {
  addStudioLights(scene, ART_COLORS.lime);
  const spy = new THREE.Group();
  spy.position.y = -0.4;
  scene.add(spy);
  spy.add(outline(part(new THREE.CapsuleGeometry(0.72, 0.7, 10, 28), toon(ART_COLORS.violet))));
  const collar = outline(part(new THREE.TorusGeometry(0.66, 0.16, 12, 32), toon("#c8b98f"), [0, -0.2, 0]));
  collar.rotation.x = Math.PI / 2;
  spy.add(collar);
  const hat = buildHat();
  const { eyes, pupils, lids } = buildEyes();
  spy.add(hat, eyes);
  const updateFloaters = addFloaters(scene, { count: 7, colors: PARTY_COLORS, spreadX: 2.6, spreadY: 1.4, keepOutRadius: 1.8 });

  return {
    update: (time) => {
      const look = glance(time, GLANCE_PERIOD);
      pupils.forEach((pupil, i) => (pupil.position.x = (i === 0 ? -0.26 : 0.26) + look * 0.08));
      const squint = 0.55 + (1 - eyeOpenness(time, 4.1)) * 0.5;
      lids.forEach((lid) => (lid.scale.y = squint));
      spy.rotation.y = look * 0.12 + pointer.x * 0.35;
      spy.rotation.z = -look * 0.05;
      spy.position.y = -0.4 + Math.sin(time * 1.8) * 0.06;
      hat.rotation.z = 0.12 + Math.sin(time * 1.8 + 0.6) * 0.04;
      updateFloaters(time);
    },
  };
};
