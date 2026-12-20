import * as THREE from "three";
import { randomFloat } from "../engine/random";
import { BURST_SECONDS, type BurstStyle } from "./burst-config";
import { clamp01 } from "./motion";
import { BOOM_COLORS, PARTY_COLORS } from "./palette";
import type { ArtBuilder } from "./stage-runtime";


const GRAVITY = -9;
const FALL_LIMIT = -3;
const FADE_SECONDS = 0.8;
const PIECE_COUNT: Record<BurstStyle, number> = { party: 150, boom: 110 };

interface Piece {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  rotation: THREE.Euler;
  spin: THREE.Vector3;
}

function visibleHalfSize(camera: THREE.PerspectiveCamera): { halfWidth: number; halfHeight: number } {
  const halfHeight = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
  return { halfWidth: halfHeight * camera.aspect, halfHeight };
}

// Two cannons in the bottom corners firing up and inwards.
function partyPiece(index: number, halfWidth: number, halfHeight: number): Piece {
  const side = index % 2 === 0 ? -1 : 1;
  return {
    position: new THREE.Vector3(side * halfWidth, -halfHeight, randomFloat(-1, 1)),
    velocity: new THREE.Vector3(-side * randomFloat(1.5, halfWidth * 2.2), randomFloat(8, 14), randomFloat(-1, 1)),
    rotation: new THREE.Euler(randomFloat(0, 6), randomFloat(0, 6), randomFloat(0, 6)),
    spin: new THREE.Vector3(randomFloat(3, 9), randomFloat(2, 6), randomFloat(1, 4)),
  };
}

// Debris flying out from the middle of the screen in every direction.
function boomPiece(): Piece {
  const direction = new THREE.Vector3(randomFloat(-1, 1), randomFloat(-0.6, 1), randomFloat(-1, 1)).normalize();
  return {
    position: new THREE.Vector3(0, 0.5, 0),
    velocity: direction.multiplyScalar(randomFloat(4, 13)),
    rotation: new THREE.Euler(randomFloat(0, 6), randomFloat(0, 6), randomFloat(0, 6)),
    spin: new THREE.Vector3(randomFloat(2, 8), randomFloat(2, 8), randomFloat(2, 8)),
  };
}

function pieceGeometry(style: BurstStyle): THREE.BufferGeometry {
  return style === "party" ? new THREE.PlaneGeometry(0.16, 0.28) : new THREE.IcosahedronGeometry(0.16, 0);
}

function addShockwave(scene: THREE.Scene): (time: number) => void {
  const flash = new THREE.Mesh(
    new THREE.SphereGeometry(1, 24, 16),
    new THREE.MeshBasicMaterial({ color: BOOM_COLORS[1], transparent: true, blending: THREE.AdditiveBlending }),
  );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1, 0.08, 8, 48),
    new THREE.MeshBasicMaterial({ color: BOOM_COLORS[3], transparent: true }),
  );
  flash.position.y = ring.position.y = 0.5;
  ring.rotation.x = Math.PI / 2.4;
  scene.add(flash, ring);
  return (time) => {
    const flashLife = clamp01(time / 0.45);
    flash.scale.setScalar(0.5 + flashLife * 4);
    (flash.material as THREE.MeshBasicMaterial).opacity = 1 - flashLife;
    const ringLife = clamp01(time / 0.9);
    ring.scale.setScalar(0.3 + ringLife * 6);
    (ring.material as THREE.MeshBasicMaterial).opacity = 1 - ringLife;
  };
}

// One-shot celebration (party) or explosion (boom) drawn over the whole screen.
export function createBurstArt(style: BurstStyle): ArtBuilder<undefined> {
  return ({ scene, camera }) => {
    scene.add(new THREE.AmbientLight(0xffffff, 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 2);
    sun.position.set(2, 4, 6);
    scene.add(sun);
    const count = PIECE_COUNT[style];
    const colors = style === "party" ? PARTY_COLORS : BOOM_COLORS;
    const material = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, transparent: true, flatShading: style === "boom" });
    const mesh = new THREE.InstancedMesh(pieceGeometry(style), material, count);
    const color = new THREE.Color();
    for (let i = 0; i < count; i++) mesh.setColorAt(i, color.set(colors[i % colors.length]!));
    scene.add(mesh);
    const updateShockwave = style === "boom" ? addShockwave(scene) : () => {};
    let pieces: Piece[] | undefined;
    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const scale = new THREE.Vector3(1, 1, 1);

    return {
      update: (time, delta) => {
        if (!pieces) {
          const { halfWidth, halfHeight } = visibleHalfSize(camera);
          pieces = Array.from({ length: count }, (_, i) => (style === "party" ? partyPiece(i, halfWidth, halfHeight) : boomPiece()));
        }
        updateShockwave(time);
        material.opacity = 1 - clamp01((time - (BURST_SECONDS - FADE_SECONDS)) / FADE_SECONDS);
        const drag = 1 - 1.4 * delta;
        pieces.forEach((piece, i) => {
          piece.velocity.y = Math.max(piece.velocity.y + GRAVITY * delta, FALL_LIMIT);
          piece.velocity.x *= drag;
          piece.velocity.z *= drag;
          piece.position.addScaledVector(piece.velocity, delta);
          piece.rotation.x += piece.spin.x * delta;
          piece.rotation.y += piece.spin.y * delta;
          piece.rotation.z += piece.spin.z * delta;
          quaternion.setFromEuler(piece.rotation);
          mesh.setMatrixAt(i, matrix.compose(piece.position, quaternion, scale));
        });
        mesh.instanceMatrix.needsUpdate = true;
      },
    };
  };
}

export const buildPartyBurst = createBurstArt("party");
export const buildBoomBurst = createBurstArt("boom");
