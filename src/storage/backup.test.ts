import { describe, expect, it } from "vitest";
import { parseBackup, pickExtras } from "./backup";

const BASE = { app: "party-goat", version: 1, exportedAt: "2026-01-01", players: [], customPacks: [], history: {} };

describe("backup", () => {
  it("still loads backups made before game options were included", () => {
    expect(parseBackup(BASE).extras).toBeUndefined();
  });

  it("keeps game options, stars and scores", () => {
    const extras = { "config:bomb": { showExample: true }, "favorite-packs": ["x"] };
    expect(parseBackup({ ...BASE, extras }).extras).toEqual(extras);
  });

  it("never lets extras replace the checked settings and players", () => {
    expect(pickExtras({ settings: 1, players: 2, scores: 3 })).toEqual({ scores: 3 });
  });

  it("rejects a file from another app", () => {
    expect(() => parseBackup({ ...BASE, app: "other" })).toThrow();
  });
});
