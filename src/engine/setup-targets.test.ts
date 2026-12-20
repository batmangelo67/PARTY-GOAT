import { describe, expect, it } from "vitest";
import { MIN_PLAYERS } from "../app/constants";
import { translate, type Translate } from "../i18n/use-t";
import { problemTarget } from "./setup-targets";

const t: Translate = (key, vars) => translate("en", key, vars);

describe("problemTarget", () => {
  it("sends a missing-players problem to the players list", () => {
    expect(problemTarget(t, t("players.needMore", { min: MIN_PLAYERS }))).toBe("players");
  });

  it("sends pack and difficulty problems to the pack picker", () => {
    expect(problemTarget(t, t("setup.needPacks"))).toBe("packs");
    expect(problemTarget(t, t("setup.noItemsAtDifficulty"))).toBe("packs");
  });

  it("leaves game-specific problems alone", () => {
    expect(problemTarget(t, "Circa needs a decoy question.")).toBeNull();
  });
});
