import { describe, expect, it } from "vitest";
import type { Translate } from "../i18n/use-t";
import type { Player } from "./players";
import { basicSetupProblems, packsProblem, playersProblem, setupStepId } from "./setup-problems";

const t: Translate = (key, vars) => (vars ? `${key}:${JSON.stringify(vars)}` : key);
const seat = (name: string): Player => ({ id: name, name });

describe("setup problems", () => {
  it("asks for the missing number of players", () => {
    expect(playersProblem(t, [seat("a")])).toEqual({ step: "players", action: 'setup.cta.players:{"count":2}' });
    expect(playersProblem(t, [seat("a"), seat("b"), seat("c")])).toBeNull();
  });

  it("needs at least one pack, treating 'not chosen yet' as none", () => {
    expect(packsProblem(t, null)?.step).toBe("packs");
    expect(packsProblem(t, [])?.step).toBe("packs");
    expect(packsProblem(t, ["en-food"])).toBeNull();
  });

  it("lists players before packs so the button fixes the first step first", () => {
    expect(basicSetupProblems(t, [], []).map((problem) => problem.step)).toEqual(["players", "packs"]);
    expect(basicSetupProblems(t, [seat("a"), seat("b"), seat("c")], ["x"])).toEqual([]);
  });

  it("gives each step a stable anchor id", () => {
    expect(setupStepId("packs")).toBe("setup-packs");
  });
});
