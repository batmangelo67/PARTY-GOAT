import { describe, expect, it } from "vitest";
import { withItemIds } from "../../content/items";
import type { PackOf } from "../../content/schema";
import { buildImpostorRound, countHints, countWords, filterByDifficulty, resolveClues } from "./logic";

describe("impostor clue modes", () => {
  it("shows nothing in none mode", () => {
    expect(resolveClues("none", "Food", "Italian")).toEqual({});
  });

  it("shows the category in category mode", () => {
    expect(resolveClues("category", "Food", "Italian")).toEqual({ category: "Food" });
  });

  it("shows the hint in hint mode", () => {
    expect(resolveClues("hint", "Food", "Italian")).toEqual({ hint: "Italian" });
  });

  it("shows both in both mode", () => {
    expect(resolveClues("both", "Food", "Italian")).toEqual({ category: "Food", hint: "Italian" });
  });

  it("falls back to the category when the hint is missing", () => {
    expect(resolveClues("hint", "Food", undefined)).toEqual({ category: "Food" });
    expect(resolveClues("both", "Food", undefined)).toEqual({ category: "Food" });
    expect(resolveClues("hint", "Food", "")).toEqual({ category: "Food" });
  });
});

describe("impostor round", () => {
  const playerIds = ["a", "b", "c", "d", "e"];

  it("assigns the requested impostors and a starter from the players", () => {
    const round = buildImpostorRound({ word: "Pizza", hint: "Italian" }, "Food", "both", playerIds, 2);
    expect(round.impostorIds.size).toBe(2);
    expect(playerIds).toContain(round.starterId);
    expect(round.word).toBe("Pizza");
    expect(round.clues).toEqual({ category: "Food", hint: "Italian" });
  });

  it("refuses more impostors than allowed", () => {
    expect(() => buildImpostorRound({ word: "Pizza" }, "Food", "none", playerIds, 3)).toThrow(RangeError);
  });

  it("counts how many words have hints", () => {
    const pack = withItemIds(
      { id: "en-test", title: "Test", language: "en", spice: 0, kind: "words", games: ["impostor"], items: [{ word: "A", hint: "x" }, { word: "B" }] },
      "custom",
    ) as PackOf<"words">;
    expect(countHints([pack])).toEqual({ withHint: 1, total: 2 });
  });
});

describe("impostor difficulty filter", () => {
  const pack = (id: string, items: PackOf<"words">["items"][number][]) =>
    withItemIds({ id, title: id, language: "en", spice: 0, kind: "words", games: ["impostor"], items }, "builtin") as PackOf<"words">;
  const mixed = pack("mixed", [
    { word: "Cat", difficulty: "easy" },
    { word: "Lynx", difficulty: "hard" },
    { word: "Custom" },
  ] as PackOf<"words">["items"]);
  const easyOnly = pack("easy", [{ word: "Dog", difficulty: "easy" }] as PackOf<"words">["items"]);

  it("keeps all words for all", () => {
    expect(countWords(filterByDifficulty([mixed, easyOnly], "all"))).toBe(4);
  });

  it("keeps matching words plus words without a difficulty, and drops empty packs", () => {
    const hard = filterByDifficulty([mixed, easyOnly], "hard");
    expect(hard.map((p) => p.id)).toEqual(["mixed"]);
    expect(hard[0]!.items.map((i) => i.word)).toEqual(["Lynx", "Custom"]);
  });

  it("falls back to everything when nothing matches", () => {
    expect(countWords(filterByDifficulty([easyOnly], "hard"))).toBe(1);
  });
});
