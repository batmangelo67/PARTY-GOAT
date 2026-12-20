// Pure timing curves for the 3D art. Times are in seconds unless the name says otherwise.

const PULSE_SHARE = 0.35;
const BLINK_SECONDS = 0.14;
const GLANCE_FLICK_SHARE = 0.1;

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function easeOutBack(progress: number): number {
  const p = clamp01(progress) - 1;
  const overshoot = 1.70158;
  return 1 + (overshoot + 1) * p ** 3 + overshoot * p ** 2;
}

export function easeInOutCubic(progress: number): number {
  const p = clamp01(progress);
  return p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
}

// 0..1 bump at the start of every beat, then rest until the next one.
export function beatPulse(time: number, beatMs: number): number {
  if (beatMs <= 0) return 0;
  const phase = ((time * 1000) % beatMs) / beatMs;
  return phase < PULSE_SHARE ? Math.sin((phase / PULSE_SHARE) * Math.PI) : 0;
}

// 0 at the slowest beat, 1 at the fastest.
export function urgency(beatMs: number, slowestMs: number, fastestMs: number): number {
  return clamp01((slowestMs - beatMs) / (slowestMs - fastestMs));
}

// 1 = eyes open, dipping to 0 for a quick blink once per period.
export function eyeOpenness(time: number, periodSeconds: number): number {
  const phase = time % periodSeconds;
  if (phase > BLINK_SECONDS) return 1;
  return Math.abs(Math.cos((phase / BLINK_SECONDS) * Math.PI));
}

// Height of a hop that lasts durationSeconds, 0 before and after.
export function hopHeight(secondsSinceHop: number, durationSeconds: number): number {
  if (secondsSinceHop < 0 || secondsSinceHop > durationSeconds) return 0;
  return Math.sin((secondsSinceHop / durationSeconds) * Math.PI);
}

// Shifty side-to-side glance between 1 (right) and -1 (left): flicks left, holds, flicks back, holds.
export function glance(time: number, periodSeconds: number): number {
  const phase = (time % periodSeconds) / periodSeconds;
  const toLeft = easeInOutCubic(phase / GLANCE_FLICK_SHARE);
  const toRight = easeInOutCubic((phase - 0.5) / GLANCE_FLICK_SHARE);
  return 1 - 2 * toLeft + 2 * toRight;
}
