import { describe, expect, it } from "vitest";
import { playableGames, spinDelays, spinSequence } from "./game-spin";

const GAMES = ["a", "b", "c", "d"];

describe("goat's pick", () => {
  it("slows down towards the end and has one pause per flash after the first", () => {
    const delays = spinDelays();
    expect([...delays].sort((a, b) => a - b)).toEqual(delays);
    expect(spinSequence(GAMES)).toHaveLength(delays.length + 1);
  });

  it("ends on a different game than the one just offered", () => {
    for (let i = 0; i < 50; i += 1) expect(spinSequence(GAMES, "b").at(-1)).not.toBe("b");
  });

  it("can land on every game", () => {
    const winners = new Set(Array.from({ length: 300 }, () => spinSequence(GAMES).at(-1)));
    expect(winners.size).toBe(GAMES.length);
  });

  it("copes with one game or none", () => {
    expect(spinSequence(["a"], "a").at(-1)).toBe("a");
    expect(spinSequence([])).toEqual([]);
  });

  it("only offers games the table is big enough for", () => {
    const games = [{ minPlayers: 2 }, { minPlayers: 4 }];
    expect(playableGames(games, 3)).toEqual([{ minPlayers: 2 }]);
    expect(playableGames(games, 0)).toHaveLength(2);
  });
});
