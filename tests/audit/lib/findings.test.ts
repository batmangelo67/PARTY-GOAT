import { describe, expect, it } from "vitest";
import { errorFindings, exitFindings, screenFindings, type ExitRecord } from "./findings";

const cleanExit: ExitRecord = {
  game: "bomb",
  screens: [{ id: "#/play/bomb", exit: "game.exit" }],
  back: { landedOn: "#/play/bomb", pauseMenu: true },
  reload: { landedOn: "#/play/bomb/setup" },
  background: { timerBefore: null, timerAfter: null, soundsWhileHidden: 0 },
  leak: { locksInGame: 1, locksAfterExit: 0, soundsAfterExit: 0 },
  landscape: [],
};

describe("audit findings", () => {
  it("finds nothing in a clean record", () => {
    expect(exitFindings(cleanExit)).toEqual([]);
    expect(screenFindings([{ id: "home", issues: [] }])).toEqual([]);
    expect(errorFindings({ console: [], page: [] })).toEqual([]);
  });

  it("names every broken exit behaviour", () => {
    const found = exitFindings({
      ...cleanExit,
      screens: [{ id: "#/play/bomb", exit: null }],
      back: { landedOn: "#/", pauseMenu: false },
      leak: { locksInGame: 1, locksAfterExit: 1, soundsAfterExit: 0 },
    });
    expect(found).toHaveLength(3);
    expect(found[0]).toBe("no way out of #/play/bomb");
  });

  it("reports layout issues and errors with where they happened", () => {
    const issues = [{ type: "small-target" as const, detail: '"OK" 20x20' }];
    expect(screenFindings([{ id: "home", issues }])).toEqual(['small-target on home: "OK" 20x20']);
    expect(errorFindings({ console: ["boom"], page: [] })).toEqual(["console error: boom"]);
  });
});
