import { describe, expect, it } from "vitest";
import { beatPulse, clamp01, easeOutBack, eyeOpenness, glance, hopHeight, urgency } from "./motion";

describe("motion curves", () => {
  it("clamp01 keeps values in 0..1", () => {
    expect(clamp01(-3)).toBe(0);
    expect(clamp01(0.4)).toBe(0.4);
    expect(clamp01(9)).toBe(1);
  });

  it("easeOutBack starts at 0, ends at 1 and overshoots on the way", () => {
    expect(easeOutBack(0)).toBeCloseTo(0);
    expect(easeOutBack(1)).toBeCloseTo(1);
    expect(Math.max(...[0.6, 0.7, 0.8, 0.9].map(easeOutBack))).toBeGreaterThan(1);
  });

  it("beatPulse peaks early in each beat and rests after", () => {
    expect(beatPulse(0, 1000)).toBeCloseTo(0);
    expect(beatPulse(0.175, 1000)).toBeCloseTo(1);
    expect(beatPulse(0.6, 1000)).toBe(0);
    expect(beatPulse(1.175, 1000)).toBeCloseTo(1);
  });

  it("beatPulse is silent for a broken beat length", () => {
    expect(beatPulse(1, 0)).toBe(0);
  });

  it("urgency maps the beat range to 0..1", () => {
    expect(urgency(1000, 1000, 120)).toBe(0);
    expect(urgency(120, 1000, 120)).toBe(1);
    expect(urgency(50, 1000, 120)).toBe(1);
  });

  it("eyes are open most of the time and close briefly", () => {
    expect(eyeOpenness(1, 4)).toBe(1);
    expect(eyeOpenness(4.07, 4)).toBeLessThan(0.1);
  });

  it("hopHeight is 0 outside the hop and 1 at its middle", () => {
    expect(hopHeight(-0.1, 0.5)).toBe(0);
    expect(hopHeight(0.25, 0.5)).toBeCloseTo(1);
    expect(hopHeight(0.6, 0.5)).toBe(0);
  });

  it("glance swings between right and left and loops smoothly", () => {
    expect(glance(0, 4)).toBeCloseTo(1);
    expect(glance(1, 4)).toBeCloseTo(-1);
    expect(glance(3, 4)).toBeCloseTo(1);
    expect(glance(3.999, 4)).toBeCloseTo(glance(4, 4), 2);
  });
});
