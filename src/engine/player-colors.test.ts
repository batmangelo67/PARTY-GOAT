import { describe, expect, it } from "vitest";
import { MAX_PLAYERS } from "../app/constants";
import { firstFreeColor, nextFreeColor, PLAYER_COLORS, withColors } from "./player-colors";

describe("player colours", () => {
  it("has a different colour for every possible player", () => {
    expect(new Set(PLAYER_COLORS).size).toBeGreaterThanOrEqual(MAX_PLAYERS);
  });

  it("gives a new player the first colour nobody uses", () => {
    expect(firstFreeColor([])).toBe(0);
    expect(firstFreeColor([{ id: "a", color: 0 }, { id: "b", color: 2 }])).toBe(1);
  });

  it("switches to the next free colour and skips the ones taken", () => {
    const players = [{ id: "a", color: 0 }, { id: "b", color: 1 }];
    expect(nextFreeColor(players, "a")).toBe(2);
    expect(nextFreeColor([{ id: "a", color: PLAYER_COLORS.length - 1 }], "a")).toBe(0);
  });

  it("keeps the same colour when all are taken", () => {
    const full = PLAYER_COLORS.map((_, color) => ({ id: String(color), color }));
    expect(nextFreeColor(full, "3")).toBe(3);
  });

  it("colours old rosters without repeats and keeps chosen colours", () => {
    const players = withColors<{ id: string; color?: number }>([{ id: "a" }, { id: "b", color: 0 }, { id: "c" }, { id: "d", color: 0 }]);
    expect(players[1]!.color).toBe(0);
    expect(new Set(players.map((player) => player.color)).size).toBe(4);
  });
});
