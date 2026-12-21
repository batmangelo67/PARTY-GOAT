import { describe, expect, it } from "vitest";
import { addScores, GAME_WIN_POINTS, leaders, NIGHT_HOURS, readNightScores, winnerIds, winPoints } from "./night-scores";

const HOUR_MS = 3_600_000;
const row = (id: string, rank: number) => ({ player: { id }, rank });

describe("night scores", () => {
  it("adds points without touching the old scores", () => {
    const before = { a: 1 };
    expect(addScores(before, { a: 2, b: 1 })).toEqual({ a: 3, b: 1 });
    expect(before).toEqual({ a: 1 });
  });

  it("keeps the scores through the night and drops them the day after", () => {
    const stored = { scores: { a: 4 }, updatedAt: 0 };
    expect(readNightScores(stored, HOUR_MS)).toEqual({ a: 4 });
    expect(readNightScores(stored, (NIGHT_HOURS + 1) * HOUR_MS)).toEqual({});
  });

  it("starts from zero when the saved data is missing or broken", () => {
    expect(readNightScores(undefined, 0)).toEqual({});
    expect(readNightScores({ scores: { a: "x" }, updatedAt: 0 }, 0)).toEqual({});
  });

  it("gives the win to first place, shared on a tie, to nobody when all are level", () => {
    expect(winnerIds([row("a", 1), row("b", 2)])).toEqual(["a"]);
    expect(winnerIds([row("a", 1), row("b", 1), row("c", 3)])).toEqual(["a", "b"]);
    expect(winnerIds([row("a", 1), row("b", 1)])).toEqual([]);
    expect(winPoints(["a"])).toEqual({ a: GAME_WIN_POINTS });
  });

  it("finds who leads tonight", () => {
    const players = [{ id: "a" }, { id: "b" }, { id: "c" }];
    expect(leaders(players, { a: 2, b: 5, gone: 9 })).toEqual({ points: 5, players: [{ id: "b" }] });
    expect(leaders(players, {})).toEqual({ points: 0, players: [] });
  });
});
