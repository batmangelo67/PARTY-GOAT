import { describe, expect, it } from "vitest";
import { withItemIds } from "./items";
import { groupPacks, orderedPacks } from "./pack-groups";
import type { PackFile } from "./schema";

const make = (id: string, extra: Partial<PackFile>, source: "builtin" | "custom" = "builtin") =>
  withItemIds({ id, title: id, language: "en", spice: 0, kind: "words", games: ["impostor"], items: [{ word: "A" }], ...extra } as PackFile, source);

const packs = [
  make("zebra", { group: "adults", spice: 2 }),
  make("serie", { group: "sports", section: "football" }),
  make("tennis", { group: "sports" }),
  make("mine", {}, "custom"),
  make("loose", {}),
  make("bees", { group: "general" }),
  make("ants", { group: "general" }),
];

describe("pack groups", () => {
  it("puts custom packs first and adults last, in folder order", () => {
    expect(groupPacks(packs).map((h) => [h.group, h.section ?? null])).toEqual([
      ["custom", null],
      ["general", null],
      ["sports", null],
      ["sports", "football"],
      ["other", null],
      ["adults", null],
    ]);
  });

  it("sorts packs by title inside a folder", () => {
    expect(orderedPacks(packs).map((p) => p.id)).toEqual(["mine", "ants", "bees", "tennis", "serie", "loose", "zebra"]);
  });

  it("returns nothing for no packs", () => {
    expect(groupPacks([])).toEqual([]);
  });
});
