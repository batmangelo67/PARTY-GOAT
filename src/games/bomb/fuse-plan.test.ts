import { describe, expect, it } from "vitest";
import {
  FUSE_LIMITS_SECONDS,
  groupPaceFactor,
  PACE_FACTOR_LIMITS,
  passesLeftInCategory,
  planFuseRange,
  targetPasses,
  type CategoryTraits,
  type FusePlanInput,
  type RoundSample,
} from "./fuse-plan";

const PLAIN: CategoryTraits = { wordRule: false };
const plan = (changes: Partial<FusePlanInput> = {}) =>
  planFuseRange({ playerCount: 5, category: PLAIN, answersUsed: 0, recentRounds: [], ...changes });
const midpoint = ([min, max]: readonly [number, number]) => (min + max) / 2;
const rounds = (count: number, sample: RoundSample) => Array.from({ length: count }, () => sample);

describe("fuse plan: players", () => {
  it("gets longer with more players, but each extra player adds less", () => {
    const at = (players: number) => targetPasses(players);
    expect(at(6)).toBeGreaterThan(at(3));
    expect(at(12)).toBeGreaterThan(at(6));
    expect(at(6) - at(3)).toBeGreaterThan(at(12) - at(9));
    expect(at(12) / at(3)).toBeLessThan(12 / 3);
  });

  it("treats fewer than the minimum players as the minimum", () => {
    expect(targetPasses(1)).toBe(targetPasses(3));
  });
});

describe("fuse plan: category", () => {
  it("gives bigger categories a longer fuse and treats untagged as medium", () => {
    const easy = midpoint(plan({ category: { difficulty: "easy", wordRule: false } }));
    const medium = midpoint(plan({ category: { difficulty: "medium", wordRule: false } }));
    const hard = midpoint(plan({ category: { difficulty: "hard", wordRule: false } }));
    expect(easy).toBeGreaterThan(medium);
    expect(medium).toBeGreaterThan(hard);
    expect(plan()).toEqual(plan({ category: { difficulty: "medium", wordRule: false } }));
  });

  it("gives word-rule categories more time per answer", () => {
    expect(midpoint(plan({ category: { wordRule: true } }))).toBeGreaterThan(midpoint(plan()));
  });

  it("shrinks the fuse as a kept category gets used up", () => {
    const fresh = midpoint(plan({ category: { difficulty: "hard", wordRule: false }, playerCount: 10 }));
    const worn = midpoint(plan({ category: { difficulty: "hard", wordRule: false }, playerCount: 10, answersUsed: 15 }));
    expect(worn).toBeLessThan(fresh);
    expect(passesLeftInCategory("hard", 999)).toBe(0);
  });

  it("caps a big table on a small category", () => {
    const hard12 = targetPasses(12, "hard");
    expect(passesLeftInCategory("hard", 0)).toBeLessThan(hard12);
  });
});

describe("fuse plan: group pace", () => {
  it("starts from the guess when nothing has been played", () => {
    expect(groupPaceFactor([])).toBe(1);
  });

  it("stretches the fuse for a slow group and shortens it for a fast one", () => {
    const slow = rounds(4, { passes: 6, seconds: 48, plannedPaceSeconds: 4 });
    const fast = rounds(4, { passes: 12, seconds: 24, plannedPaceSeconds: 4 });
    expect(midpoint(plan({ recentRounds: slow }))).toBeGreaterThan(midpoint(plan()));
    expect(midpoint(plan({ recentRounds: fast }))).toBeLessThan(midpoint(plan()));
  });

  it("trusts one short round less than many", () => {
    const sample = { passes: 3, seconds: 24, plannedPaceSeconds: 4 };
    expect(groupPaceFactor([sample])).toBeLessThan(groupPaceFactor(rounds(5, sample)));
  });

  it("stays within limits even when nobody passed at all", () => {
    const frozen = rounds(6, { passes: 0, seconds: 60, plannedPaceSeconds: 4 });
    expect(groupPaceFactor(frozen)).toBeLessThanOrEqual(PACE_FACTOR_LIMITS[1]);
  });
});

describe("fuse plan: range", () => {
  it("always returns a valid range inside the hard limits", () => {
    const extremes: Partial<FusePlanInput>[] = [
      { playerCount: 3, category: { difficulty: "hard", wordRule: false }, answersUsed: 500 },
      { playerCount: 12, category: { difficulty: "easy", wordRule: true }, recentRounds: rounds(6, { passes: 0, seconds: 90, plannedPaceSeconds: 4 }) },
    ];
    for (const extreme of extremes) {
      const [min, max] = plan(extreme);
      expect(min).toBeGreaterThanOrEqual(FUSE_LIMITS_SECONDS[0]);
      expect(max).toBeLessThanOrEqual(FUSE_LIMITS_SECONDS[1]);
      expect(max).toBeGreaterThan(min);
    }
  });
});
