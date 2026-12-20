import * as THREE from "three";
import { randomFloat } from "../engine/random";
import { PARTY_COLORS } from "./palette";

interface RainOptions {
  count: number;
  width: number;
  height: number;
  depth: number;
}

interface Flake {
  position: THREE.Vector3;
  rotation: THREE.Euler;
  fall: number;
  spin: number;
  sway: number;
}

// Slow confetti drifting down behind the main art, wrapping back to the top.
export function addConfettiRain(scene: THREE.Scene, options: RainOptions): (time: number, delta: number) => void {
  const geometry = new THREE.PlaneGeometry(0.07, 0.13);
  const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0.75 });
  const mesh = new THREE.InstancedMesh(geometry, material, options.count);
  const color = new THREE.Color();
  const top = options.height / 2;
  const flakes: Flake[] = Array.from({ length: options.count }, (_, index) => {
    mesh.setColorAt(index, color.set(PARTY_COLORS[index % PARTY_COLORS.length]!));
    return {
      position: new THREE.Vector3(randomFloat(-options.width / 2, options.width / 2), randomFloat(-top, top), options.depth + randomFloat(-1, 1)),
      rotation: new THREE.Euler(randomFloat(0, 6), randomFloat(0, 6), 0),
      fall: randomFloat(0.25, 0.6),
      spin: randomFloat(1, 3),
      sway: randomFloat(0, Math.PI * 2),
    };
  });
  scene.add(mesh);
  const matrix = new THREE.Matrix4();
  const quaternion = new THREE.Quaternion();
  const scale = new THREE.Vector3(1, 1, 1);
  const spot = new THREE.Vector3();

  return (time, delta) => {
    flakes.forEach((flake, index) => {
      flake.position.y -= flake.fall * delta;
      if (flake.position.y < -top) flake.position.y = top;
      flake.rotation.x += flake.spin * delta;
      flake.rotation.y += flake.spin * 0.6 * delta;
      const x = flake.position.x + Math.sin(time + flake.sway) * 0.15;
      quaternion.setFromEuler(flake.rotation);
      matrix.compose(spot.set(x, flake.position.y, flake.position.z), quaternion, scale);
      mesh.setMatrixAt(index, matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
}
