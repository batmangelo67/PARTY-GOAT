import * as THREE from "three";
import { randomFloat } from "../engine/random";
import { ART_COLORS } from "./palette";

const GRADIENT_STEPS = [90, 170, 255];
const OUTLINE_WORLD_THICKNESS = 0.035;

let gradientMap: THREE.DataTexture | undefined;

// Three flat bands of light give every material the same cel-shaded look.
function toonGradient(): THREE.DataTexture {
  if (gradientMap) return gradientMap;
  const texture = new THREE.DataTexture(new Uint8Array(GRADIENT_STEPS), GRADIENT_STEPS.length, 1, THREE.RedFormat);
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.needsUpdate = true;
  gradientMap = texture;
  return texture;
}

export function toon(color: THREE.ColorRepresentation, extra: THREE.MeshToonMaterialParameters = {}): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({ color, gradientMap: toonGradient(), ...extra });
}

function outlineMaterial(thickness: number): THREE.MeshBasicMaterial {
  const material = new THREE.MeshBasicMaterial({ color: ART_COLORS.outline, side: THREE.BackSide });
  const value = thickness.toFixed(4);
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `vec3 transformed = vec3(position) + normalize(normal) * ${value};`,
    );
  };
  material.customProgramCacheKey = () => `outline-${value}`;
  return material;
}

// Inked edge: a slightly inflated back-face copy of the mesh, drawn in the outline color.
export function outline(mesh: THREE.Mesh, worldThickness = OUTLINE_WORLD_THICKNESS): THREE.Mesh {
  const scale = Math.max(mesh.scale.x, mesh.scale.y, mesh.scale.z, 0.001);
  const hull = new THREE.Mesh(mesh.geometry, outlineMaterial(worldThickness / scale));
  hull.raycast = () => {};
  mesh.add(hull);
  return mesh;
}

export function part(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  position: [number, number, number] = [0, 0, 0],
  scale: [number, number, number] = [1, 1, 1],
): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  return mesh;
}

// A tube that narrows towards its end, for horns and curly fuses.
export function taperedTube(points: THREE.Vector3[], radius: number, tipScale: number, segments = 32): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const radial = 12;
  const geometry = new THREE.TubeGeometry(curve, segments, radius, radial, false);
  const position = geometry.attributes.position as THREE.BufferAttribute;
  const vertex = new THREE.Vector3();
  for (let ring = 0; ring <= segments; ring++) {
    const center = curve.getPointAt(ring / segments);
    const shrink = 1 - (1 - tipScale) * (ring / segments);
    for (let side = 0; side <= radial; side++) {
      const index = ring * (radial + 1) + side;
      vertex.fromBufferAttribute(position, index).sub(center).multiplyScalar(shrink).add(center);
      position.setXYZ(index, vertex.x, vertex.y, vertex.z);
    }
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function stripedTexture(base: string, stripe: string, stripes = 6): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = base;
    context.fillRect(0, 0, size, size);
    context.fillStyle = stripe;
    const band = size / stripes;
    for (let i = 0; i < stripes; i += 2) context.fillRect(i * band, 0, band, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

export function addStudioLights(scene: THREE.Scene, rimColor: THREE.ColorRepresentation = ART_COLORS.violet): void {
  scene.add(new THREE.AmbientLight(0xffffff, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(3, 4, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(rimColor, 2);
  rim.position.set(-4, 2, -3);
  scene.add(rim);
}

function floaterGeometry(index: number): THREE.BufferGeometry {
  switch (index % 4) {
    case 0:
      return new THREE.IcosahedronGeometry(0.17, 0);
    case 1:
      return new THREE.TorusGeometry(0.13, 0.055, 10, 24);
    case 2:
      return new THREE.OctahedronGeometry(0.16, 0);
    default:
      return new THREE.SphereGeometry(0.11, 16, 12);
  }
}

interface FloaterOptions {
  count: number;
  colors: readonly string[];
  spreadX: number;
  spreadY: number;
  keepOutRadius: number;
}

// Small party shapes drifting around the main character, keeping clear of its middle.
export function addFloaters(scene: THREE.Scene, options: FloaterOptions): (time: number) => void {
  const floaters = Array.from({ length: options.count }, (_, index) => {
    const color = options.colors[index % options.colors.length]!;
    const mesh = new THREE.Mesh(floaterGeometry(index), toon(color));
    const angle = (index / options.count) * Math.PI * 2 + randomFloat(-0.3, 0.3);
    const reach = options.keepOutRadius + randomFloat(0.2, 1);
    const base = new THREE.Vector3(
      Math.cos(angle) * Math.max(reach, options.spreadX * randomFloat(0.6, 1)),
      Math.sin(angle) * Math.min(reach, options.spreadY),
      randomFloat(-1.6, -0.2),
    );
    mesh.position.copy(base);
    scene.add(mesh);
    return { mesh, base, phase: randomFloat(0, Math.PI * 2), spin: randomFloat(0.4, 1.2) };
  });
  return (time) => {
    for (const floater of floaters) {
      floater.mesh.position.y = floater.base.y + Math.sin(time * 0.9 + floater.phase) * 0.12;
      floater.mesh.rotation.x = time * floater.spin;
      floater.mesh.rotation.y = time * floater.spin * 0.7;
    }
  };
}

function disposeMaterial(material: THREE.Material): void {
  for (const value of Object.values(material)) {
    if (value instanceof THREE.Texture && value !== gradientMap) value.dispose();
  }
  material.dispose();
}

export function disposeObject(root: THREE.Object3D): void {
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.InstancedMesh)) return;
    object.geometry.dispose();
    const materials: THREE.Material[] = Array.isArray(object.material) ? object.material : [object.material];
    materials.forEach(disposeMaterial);
  });
}
