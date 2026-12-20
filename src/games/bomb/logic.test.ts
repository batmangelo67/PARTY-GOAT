import { describe, expect, it } from "vitest";
import { withItemIds } from "../../content/items";
import type { PackOf } from "../../content/schema";
import {
  explosionRanking,
  FUSE_LENGTHS,
  FUSE_RANGES_SECONDS,
  hasExploded,
  passBomb,
  pickCategory,
  remainingMs,
  rollFuseMs,
  startHolder,
  tickIntervalMs,
  TICK_FASTEST_MS,
  TICK_SLOWEST_MS,
  undoPass,
} from "./logic";

describe("bomb fuse", () => {
  it.each(FUSE_LENGTHS)("%s fuse always stays inside its range", (length) => {
    const [min, max] = FUSE_RANGES_SECONDS[length];
    for (let i = 0; i < 2000; i++) {
      const fuse = rollFuseMs(length);
      expect(fuse).toBeGreaterThanOrEqual(min * 1000);
      expect(fuse).toBeLessThanOrEqual(max * 1000);
    }
  });

  it("ticks get shorter as time runs out", () => {
    const fuse = { startedAt: 1000, durationMs: 30000 };
    const intervals = [0, 10000, 20000, 25000, 29000, 30000].map((t) => tickIntervalMs(fuse, 1000 + t));
    expect(intervals[0]).toBe(TICK_SLOWEST_MS);
    expect(intervals.at(-1)).toBe(TICK_FASTEST_MS);
    for (let i = 1; i < intervals.length; i++) expect(intervals[i]!).toBeLessThan(intervals[i - 1]!);
  });

  it("explodes exactly when the fuse runs out", () => {
    const fuse = { startedAt: 500, durationMs: 20000 };
    expect(hasExploded(fuse, 20499)).toBe(false);
    expect(hasExploded(fuse, 20500)).toBe(true);
  });

  it("still explodes after a long background gap", () => {
    const fuse = { startedAt: 0, durationMs: 25000 };
    expect(hasExploded(fuse, 5000)).toBe(false);
    const resumedAt = 5000 + 10 * 60 * 1000;
    expect(hasExploded(fuse, resumedAt)).toBe(true);
    expect(remainingMs(fuse, resumedAt)).toBe(0);
    expect(tickIntervalMs(fuse, resumedAt)).toBe(TICK_FASTEST_MS);
  });
});

describe("bomb holder", () => {
  it("advances in list order and wraps", () => {
    let state = startHolder(1);
    state = passBomb(state, 3);
    expect(state.index).toBe(2);
    state = passBomb(state, 3);
    expect(state.index).toBe(0);
  });

  it("undoes passes one at a time and stops at the start", () => {
    let state = passBomb(passBomb(startHolder(0), 4), 4);
    state = undoPass(state);
    expect(state.index).toBe(1);
    state = undoPass(undoPass(state));
    expect(state).toEqual(startHolder(0));
  });
});

describe("bomb categories and ranking", () => {
  const pack = withItemIds(
    {
      id: "en-bomb-test",
      title: "Test",
      language: "en",
      spice: 0,
      kind: "prompts",
      games: ["bomb"],
      items: [{ text: "Animals", examples: ["Dog"] }, { text: "Fruits" }, { text: "Colours" }],
    },
    "builtin",
  ) as PackOf<"prompts">;
  const [animals, fruits, colours] = pack.items.map((item) => item.id);

  it("uses each prompt once before repeating", () => {
    for (let i = 0; i < 50; i++) expect(pickCategory([pack], [animals!, fruits!]).title).toBe("Colours");
    expect(pickCategory([pack], [fruits!, colours!])).toEqual({ id: animals, title: "Animals", example: "Dog" });
  });

  it("avoids the current prompt once all are used", () => {
    for (let i = 0; i < 50; i++) expect(pickCategory([pack], [animals!, fruits!, colours!]).id).not.toBe(colours);
  });

  it("has no example when the prompt gives none", () => {
    expect(pickCategory([pack], [animals!, colours!]).example).toBeUndefined();
  });

  it("ranks fewest explosions first", () => {
    const players = [{ id: "x" }, { id: "y" }, { id: "z" }];
    expect(explosionRanking(players, { x: 2, z: 1 }).map((p) => p.id)).toEqual(["y", "z", "x"]);
  });
});
