import { describe, expect, it } from "vitest";
import { podiumOrder } from "./podium-places";

const rows = (...ranks: number[]) => ranks.map((rank, i) => ({ id: "abcd"[i], rank }));

describe("podium", () => {
  it("puts the winner in the middle", () => {
    expect(podiumOrder(rows(1, 2, 3, 4)).map((row) => row.id)).toEqual(["b", "a", "c"]);
  });

  it("keeps shared places", () => {
    expect(podiumOrder(rows(1, 1, 3)).map((row) => row.rank)).toEqual([1, 1, 3]);
  });

  it("stays away for tiny groups and full ties", () => {
    expect(podiumOrder(rows(1, 2))).toEqual([]);
    expect(podiumOrder(rows(1, 1, 1))).toEqual([]);
  });
});
