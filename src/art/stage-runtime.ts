import * as THREE from "three";
import { disposeObject } from "./toon";

export interface ArtContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  // Smoothed pointer position over the stage, -1..1 on both axes (up is +y).
  pointer: THREE.Vector2;
}

export interface ArtHandle<P> {
  update: (time: number, delta: number, params: P) => void;
  tap?: () => void;
  dispose?: () => void;
}

export type ArtBuilder<P> = (context: ArtContext) => ArtHandle<P>;

export interface StageOptions<P> {
  getParams: () => P;
  reducedMotion: boolean;
  fov: number;
  cameraZ: number;
  onTap?: () => void;
}

// iPhones report a device pixel ratio of 3; 2 looks the same on a cel-shaded scene for far less GPU work.
const MAX_PIXEL_RATIO = 2;
const MIN_PIXEL_RATIO = 1;
const PIXEL_RATIO_STEP = 0.25;
// Over this average frame time (about 40 fps) the stage lowers its resolution to keep animations smooth.
const SLOW_FRAME_SECONDS = 1 / 40;
const FRAMES_PER_CHECK = 45;
const MAX_FRAME_SECONDS = 1 / 20;
const STILL_FRAME_TIME = 1.2;
const POINTER_EASE = 0.08;

function startingPixelRatio(): number {
  return Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
}

function createRenderer(): THREE.WebGLRenderer {
  // Retina screens hide jagged edges on their own, so skip the costly antialiasing there.
  const antialias = startingPixelRatio() < 2;
  const renderer = new THREE.WebGLRenderer({ antialias, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(startingPixelRatio());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.style.display = "block";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  return renderer;
}

// On a phone the "pointer" is the finger: the art leans towards it while touching, then settles back.
function trackPointer(element: HTMLElement, target: THREE.Vector2): () => void {
  const onMove = (event: PointerEvent) => {
    const rect = element.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
    target.set(THREE.MathUtils.clamp(x, -1, 1), THREE.MathUtils.clamp(y, -1, 1));
  };
  const onRelease = () => target.set(0, 0);
  window.addEventListener("pointermove", onMove, { passive: true });
  element.addEventListener("pointerdown", onMove, { passive: true });
  window.addEventListener("pointerup", onRelease, { passive: true });
  window.addEventListener("pointercancel", onRelease, { passive: true });
  return () => {
    window.removeEventListener("pointermove", onMove);
    element.removeEventListener("pointerdown", onMove);
    window.removeEventListener("pointerup", onRelease);
    window.removeEventListener("pointercancel", onRelease);
  };
}

// Drops the resolution step by step while frames are slow, so older iPhones stay smooth.
function createFrameGovernor(renderer: THREE.WebGLRenderer): (delta: number) => void {
  let frames = 0;
  let total = 0;
  return (delta) => {
    frames++;
    total += delta;
    if (frames < FRAMES_PER_CHECK) return;
    const ratio = renderer.getPixelRatio();
    if (total / frames > SLOW_FRAME_SECONDS && ratio > MIN_PIXEL_RATIO) {
      renderer.setPixelRatio(Math.max(MIN_PIXEL_RATIO, ratio - PIXEL_RATIO_STEP));
    }
    frames = 0;
    total = 0;
  };
}

// Stops drawing while the stage is scrolled out of view, to save battery.
function whenVisible(element: HTMLElement, onChange: (visible: boolean) => void): () => void {
  if (typeof IntersectionObserver === "undefined") return () => {};
  const observer = new IntersectionObserver((entries) => onChange(entries.some((entry) => entry.isIntersecting)));
  observer.observe(element);
  return () => observer.disconnect();
}

// Mounts a self-contained WebGL scene in the container and returns its teardown.
export function mountStage<P>(container: HTMLElement, build: ArtBuilder<P>, options: StageOptions<P>): () => void {
  const renderer = createRenderer();
  container.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(options.fov, 1, 0.1, 100);
  camera.position.set(0, 0, options.cameraZ);
  const rawPointer = new THREE.Vector2();
  const pointer = new THREE.Vector2();
  const art = build({ scene, camera, pointer });
  const clock = new THREE.Clock();

  const renderStill = () => {
    art.update(STILL_FRAME_TIME, 0, options.getParams());
    renderer.render(scene, camera);
  };
  const governFrames = createFrameGovernor(renderer);
  const frame = () => {
    const rawDelta = clock.getDelta();
    governFrames(rawDelta);
    const delta = Math.min(rawDelta, MAX_FRAME_SECONDS);
    pointer.lerp(rawPointer, POINTER_EASE);
    art.update(clock.elapsedTime, delta, options.getParams());
    renderer.render(scene, camera);
  };
  const resize = () => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (width === 0 || height === 0) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (options.reducedMotion) renderStill();
  };
  const onTap = () => {
    art.tap?.();
    options.onTap?.();
  };

  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();
  const stopPointer = options.reducedMotion ? () => {} : trackPointer(container, rawPointer);
  // "click" rather than "pointerdown": a finger that starts a scroll on the art isn't a tap.
  container.addEventListener("click", onTap);
  const setRunning = (running: boolean) => {
    if (options.reducedMotion) return;
    if (running) clock.getDelta();
    renderer.setAnimationLoop(running ? frame : null);
  };
  setRunning(true);
  const stopWatching = whenVisible(container, setRunning);

  return () => {
    stopWatching();
    renderer.setAnimationLoop(null);
    observer.disconnect();
    stopPointer();
    container.removeEventListener("click", onTap);
    art.dispose?.();
    disposeObject(scene);
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
}
