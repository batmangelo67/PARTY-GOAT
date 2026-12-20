import { describe, expect, it } from "vitest";
import { MAX_SELECTED_PACKS } from "../app/constants";
import { addPackEvictingOldest, isSelectionFull, normalizeSelection, sameSelection, togglePack } from "./pack-selection";

const ids = (n: number) => Array.from({ length: n }, (_, i) => `p${i}`);

describe("pack selection", () => {
  it("caps the selection at five packs", () => {
    expect(MAX_SELECTED_PACKS).toBe(5);
    const full = ids(5);
    expect(isSelectionFull(full)).toBe(true);
    expect(togglePack(full, "extra")).toEqual(full);
  });

  it("toggles packs on and off", () => {
    expect(togglePack(["a"], "b")).toEqual(["a", "b"]);
    expect(togglePack(["a", "b"], "a")).toEqual(["b"]);
    expect(togglePack(ids(5), "p2")).toEqual(["p0", "p1", "p3", "p4"]);
  });

  it("adds a new pack by dropping the oldest when full", () => {
    expect(addPackEvictingOldest(ids(5), "new")).toEqual(["p1", "p2", "p3", "p4", "new"]);
    expect(addPackEvictingOldest(["a"], "new")).toEqual(["a", "new"]);
    expect(addPackEvictingOldest(["a"], "a")).toEqual(["a"]);
  });

  it("defaults to the first five packs on offer", () => {
    expect(normalizeSelection(null, ids(9))).toEqual(ids(5));
    expect(normalizeSelection(null, ["a", "b"])).toEqual(["a", "b"]);
    expect(normalizeSelection(null, ["spicy", "a"], ["a"])).toEqual(["a"]);
  });

  it("drops hidden packs and trims old oversized selections", () => {
    expect(normalizeSelection(["a", "gone", "b"], ["a", "b"])).toEqual(["a", "b"]);
    expect(normalizeSelection(ids(8), ids(8))).toEqual(ids(5));
    expect(normalizeSelection([], ids(3))).toEqual([]);
  });

  it("falls back to the defaults when every chosen pack is gone", () => {
    expect(normalizeSelection(["old-a", "old-b"], ["a", "b", "c"], ["b", "c"])).toEqual(["b", "c"]);
  });

  it("compares selections in order", () => {
    expect(sameSelection(["a", "b"], ["a", "b"])).toBe(true);
    expect(sameSelection(null, [])).toBe(false);
    expect(sameSelection(["a"], ["a", "b"])).toBe(false);
  });
});
