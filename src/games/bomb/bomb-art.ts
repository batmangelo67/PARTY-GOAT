import * as THREE from "three";
import { beatPulse, eyeOpenness, urgency } from "../../art/motion";
import { ART_COLORS, BOOM_COLORS } from "../../art/palette";
import type { ArtBuilder, ArtContext } from "../../art/stage-runtime";
import { addFloaters, addStudioLights, outline, part, taperedTube, toon } from "../../art/toon";
import { randomFloat } from "../../engine/random";
import { TICK_FASTEST_MS, TICK_SLOWEST_MS } from "./logic";

export interface BombArtParams {
  active: boolean;
  beatMs: number;
}

const SPARK_COUNT = 40;
const SPARK_LIFE = 0.45;
const CAP_TILT = 0.6;
const IDLE_PARAMS: BombArtParams = { active: false, beatMs: TICK_SLOWEST_MS };

interface Spark {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  age: number;
}

function fusePoints(): THREE.Vector3[] {
  const base = new THREE.Vector3(Math.sin(CAP_TILT), Math.cos(CAP_TILT), 0).multiplyScalar(1.2);
  return [
    base.clone(),
    base.clone().add(new THREE.Vector3(0.12, 0.32, 0.05)),
    base.clone().add(new THREE.Vector3(0.42, 0.48, 0.12)),
    base.clone().add(new THREE.Vector3(0.62, 0.3, 0.16)),
  ];
}

function buildFace(): { face: THREE.Group; eyes: THREE.Group[]; pupils: THREE.Mesh[]; brows: THREE.Mesh[] } {
  const face = new THREE.Group();
  face.position.set(-0.05, -0.05, 0);
  const ink = new THREE.MeshBasicMaterial({ color: ART_COLORS.outline });
  const eyes: THREE.Group[] = [];
  const pupils: THREE.Mesh[] = [];
  const brows: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.set(side * 0.3, 0.08, 0.86);
    eye.add(outline(part(new THREE.SphereGeometry(0.19, 20, 14), toon("#ffffff"), [0, 0, 0], [1, 1.15, 0.55])));
    const pupil = part(new THREE.SphereGeometry(0.085, 12, 10), ink, [0, -0.02, 0.1], [1, 1, 0.5]);
    eye.add(pupil);
    const brow = part(new THREE.BoxGeometry(0.26, 0.05, 0.05), ink, [side * 0.3, 0.36, 0.88]);
    face.add(eye, brow);
    eyes.push(eye);
    pupils.push(pupil);
    brows.push(brow);
  }
  return { face, eyes, pupils, brows };
}

function buildSparks(scene: THREE.Scene): { points: THREE.Points; sparks: Spark[] } {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(SPARK_COUNT * 3), 3));
  const material = new THREE.PointsMaterial({
    color: BOOM_COLORS[1],
    size: 0.13,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const points = new THREE.Points(geometry, material);
  scene.add(points);
  const sparks = Array.from({ length: SPARK_COUNT }, () => ({
    position: new THREE.Vector3(),
    velocity: new THREE.Vector3(),
    age: randomFloat(0, SPARK_LIFE),
  }));
  return { points, sparks };
}

function updateSparks(points: THREE.Points, sparks: Spark[], tip: THREE.Vector3, delta: number, rate: number): void {
  const attribute = points.geometry.attributes.position as THREE.BufferAttribute;
  sparks.forEach((spark, i) => {
    spark.age += delta * rate;
    if (spark.age > SPARK_LIFE) {
      spark.age = 0;
      spark.position.copy(tip);
      spark.velocity.set(randomFloat(-1.5, 1.5), randomFloat(0.2, 2.2), randomFloat(-1, 1));
    }
    spark.position.addScaledVector(spark.velocity, delta);
    attribute.setXYZ(i, spark.position.x, spark.position.y, spark.position.z);
  });
  attribute.needsUpdate = true;
}

// A nervous cartoon bomb: beats with the fuse, shakes harder and glows red as time runs out.
export const buildBombArt: ArtBuilder<BombArtParams> = ({ scene }: ArtContext) => {
  addStudioLights(scene, ART_COLORS.red);
  const bomb = new THREE.Group();
  scene.add(bomb);
  const bodyMaterial = toon(ART_COLORS.plum, { emissive: new THREE.Color(ART_COLORS.red), emissiveIntensity: 0 });
  bomb.add(outline(part(new THREE.SphereGeometry(1, 40, 28), bodyMaterial)));
  bomb.add(part(new THREE.SphereGeometry(0.22, 16, 12), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.35 }), [-0.45, 0.5, 0.72], [1, 0.6, 0.4]));
  const cap = outline(part(new THREE.CylinderGeometry(0.3, 0.36, 0.32, 24), toon(ART_COLORS.slate)));
  cap.position.set(Math.sin(CAP_TILT), Math.cos(CAP_TILT), 0).multiplyScalar(1.02);
  cap.rotation.z = -CAP_TILT;
  bomb.add(cap);
  const points = fusePoints();
  bomb.add(outline(new THREE.Mesh(taperedTube(points, 0.07, 0.8, 24), toon(ART_COLORS.horn))));
  const tipLocal = points[points.length - 1]!;
  const glow = part(new THREE.SphereGeometry(0.12, 12, 10), new THREE.MeshBasicMaterial({ color: ART_COLORS.lime }), [tipLocal.x, tipLocal.y, tipLocal.z]);
  bomb.add(glow);
  const { face, eyes, pupils, brows } = buildFace();
  bomb.add(face);
  const { points: sparkPoints, sparks } = buildSparks(scene);
  const updateFloaters = addFloaters(scene, { count: 6, colors: BOOM_COLORS.slice(0, 3), spreadX: 2.4, spreadY: 1.4, keepOutRadius: 1.8 });
  const tipWorld = new THREE.Vector3();

  return {
    update: (time, delta, params) => {
      const heat = params.active ? urgency(params.beatMs, TICK_SLOWEST_MS, TICK_FASTEST_MS) : 0;
      const pulse = params.active ? beatPulse(time, params.beatMs) : 0;
      bomb.scale.setScalar(1 + pulse * (0.05 + heat * 0.07));
      const shake = heat * 0.07;
      bomb.position.set(Math.sin(time * 61) * shake, Math.sin(time * 1.6) * 0.08 + Math.cos(time * 53) * shake, 0);
      bomb.rotation.z = Math.sin(time * (params.active ? 9 : 1.2)) * (params.active ? 0.05 + heat * 0.06 : 0.06);
      bomb.rotation.y = Math.sin(time * 0.7) * 0.25;
      bodyMaterial.emissiveIntensity = pulse * heat * 0.9;
      const openness = Math.max(eyeOpenness(time, params.active ? 1.6 : 3.3), 0.1);
      eyes.forEach((eye) => (eye.scale.y = openness * (1 + heat * 0.25)));
      const look = params.active ? Math.sin(time * (4 + heat * 12)) * 0.07 : Math.sin(time * 0.8) * 0.05;
      pupils.forEach((pupil) => (pupil.position.x = look));
      brows.forEach((brow, i) => (brow.rotation.z = (i === 0 ? -1 : 1) * (params.active ? 0.15 + heat * 0.25 : -0.05)));
      face.position.y = -0.05 + (params.active ? 0 : Math.sin(time * 2) * 0.01);
      glow.visible = params.active;
      sparkPoints.visible = params.active;
      if (params.active) {
        glow.scale.setScalar(0.8 + Math.sin(time * 40) * 0.3);
        glow.getWorldPosition(tipWorld);
        updateSparks(sparkPoints, sparks, tipWorld, delta, 1 + heat * 1.5);
      }
      updateFloaters(time);
    },
  };
};

export const buildBombHeroArt: ArtBuilder<undefined> = (context) => {
  const art = buildBombArt(context);
  return { update: (time, delta) => art.update(time, delta, IDLE_PARAMS) };
};
