export type SwipeResult = "next" | "back" | "none";

const THRESHOLD_PX = 70;
const FLICK_PX_PER_MS = 0.5;
const FLICK_MIN_PX = 24;
const MAX_TILT_DEG = 10;
const TILT_PER_PX = 0.05;

// Left deals the next card, right brings the last one back. A short fast flick counts like a long drag.
export function readSwipe(dx: number, elapsedMs: number, canBack: boolean): SwipeResult {
  const flick = Math.abs(dx) >= FLICK_MIN_PX && Math.abs(dx) / Math.max(elapsedMs, 1) >= FLICK_PX_PER_MS;
  if (Math.abs(dx) < THRESHOLD_PX && !flick) return "none";
  if (dx < 0) return "next";
  return canBack ? "back" : "none";
}

export function swipeTilt(dx: number): number {
  return Math.max(-MAX_TILT_DEG, Math.min(MAX_TILT_DEG, dx * TILT_PER_PX));
}
