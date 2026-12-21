import { MAX_PLAYERS, MIN_PLAYERS } from "../../app/constants";
import type { Difficulty } from "../../content/schema";

export type FuseRange = readonly [minSeconds: number, maxSeconds: number];

// The fuse is planned in passes (answers), then turned into seconds with the group's own pace.
export const BASE_PASSES = 7;
// Below 1, so each extra player adds a little less: 3 players ≈ 7 passes, 12 players ≈ 16.
export const PLAYER_CURVE = 0.6;
export const MIN_PASSES = 4;

// How many easy answers a category roughly has, from its difficulty tag (untagged = medium).
export const ANSWER_CAPACITY: Record<Difficulty, number> = { easy: 80, medium: 45, hard: 25 };
export const BREADTH_SCALE: Record<Difficulty, number> = { easy: 1.25, medium: 1, hard: 0.8 };
// Never plan more than this share of the answers a category still has left.
export const MAX_SHARE_OF_REMAINING = 0.5;

export const BASE_PACE_SECONDS = 4;
export const WORD_RULE_PACE_SECONDS = 1.5;
// How many observed passes it takes before the group's real pace counts as much as the guess.
export const PACE_TRUST_PASSES = 12;
export const PACE_FACTOR_LIMITS = [0.6, 1.8] as const;
export const RECENT_ROUNDS = 6;

// The secret moment lands anywhere in this band around the plan, so nobody can count it.
export const SPREAD = [0.75, 1.3] as const;
export const FUSE_LIMITS_SECONDS = [10, 120] as const;

export interface CategoryTraits {
  difficulty?: Difficulty;
  wordRule: boolean;
}

export interface RoundSample {
  passes: number;
  seconds: number;
  plannedPaceSeconds: number;
}

export interface FusePlanInput {
  playerCount: number;
  category: CategoryTraits;
  answersUsed: number;
  recentRounds: readonly RoundSample[];
}

const clamp = (value: number, [min, max]: readonly [number, number]) => Math.min(max, Math.max(min, value));

export function targetPasses(playerCount: number, difficulty: Difficulty = "medium"): number {
  const players = clamp(playerCount, [MIN_PLAYERS, MAX_PLAYERS]);
  return BASE_PASSES * (players / MIN_PLAYERS) ** PLAYER_CURVE * BREADTH_SCALE[difficulty];
}

// A category that has already been played (Keep it mode) has fewer fresh answers, so its fuse shrinks.
export function passesLeftInCategory(difficulty: Difficulty = "medium", answersUsed: number): number {
  return Math.max(0, ANSWER_CAPACITY[difficulty] - answersUsed) * MAX_SHARE_OF_REMAINING;
}

export function plannedPaceSeconds(category: CategoryTraits): number {
  return BASE_PACE_SECONDS + (category.wordRule ? WORD_RULE_PACE_SECONDS : 0);
}

// 1 = the group plays at the guessed pace; above 1 = slower. Leans on real data as it piles up.
export function groupPaceFactor(recentRounds: readonly RoundSample[]): number {
  const rounds = recentRounds.slice(-RECENT_ROUNDS);
  const passes = rounds.reduce((sum, round) => sum + round.passes, 0);
  const expected = rounds.reduce((sum, round) => sum + Math.max(round.passes, 1) * round.plannedPaceSeconds, 0);
  if (expected === 0) return 1;
  const observed = rounds.reduce((sum, round) => sum + round.seconds, 0) / expected;
  const trust = passes / (passes + PACE_TRUST_PASSES);
  return clamp(1 + (observed - 1) * trust, PACE_FACTOR_LIMITS);
}

export function planFuseRange(input: FusePlanInput): FuseRange {
  const { difficulty } = input.category;
  const passes = Math.max(MIN_PASSES, Math.min(targetPasses(input.playerCount, difficulty), passesLeftInCategory(difficulty, input.answersUsed)));
  const center = passes * plannedPaceSeconds(input.category) * groupPaceFactor(input.recentRounds);
  const [floor, ceiling] = FUSE_LIMITS_SECONDS;
  const min = Math.round(clamp(center * SPREAD[0], [floor, ceiling - 1]));
  const max = Math.round(clamp(center * SPREAD[1], [min + 1, ceiling]));
  return [min, max];
}
