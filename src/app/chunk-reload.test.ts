import { describe, expect, it } from "vitest";
import { canReload, isChunkLoadError } from "./chunk-reload";

describe("chunk reload", () => {
  it("recognises missing screen files in every browser's wording", () => {
    expect(isChunkLoadError(new TypeError("Importing a module script failed."))).toBe(true);
    expect(isChunkLoadError(new TypeError("Failed to fetch dynamically imported module: /assets/x.js"))).toBe(true);
    expect(isChunkLoadError(new TypeError("error loading dynamically imported module"))).toBe(true);
  });

  it("leaves ordinary crashes alone", () => {
    expect(isChunkLoadError(new Error("Cannot read properties of undefined"))).toBe(false);
    expect(isChunkLoadError("text")).toBe(false);
  });

  it("reloads once, not in a loop", () => {
    expect(canReload(null, 1000)).toBe(true);
    expect(canReload(1000, 2000)).toBe(false);
    expect(canReload(1000, 60_000)).toBe(true);
  });
});
