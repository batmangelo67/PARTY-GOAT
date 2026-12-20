import { useNavigate } from "react-router";
import { ContentPicker } from "../../engine/content-picker";
import type { Player } from "../../engine/players";
import { usePlayersStore } from "../../engine/players-store";
import { OptionGroup, PlayersPanel, SetupLayout, SetupSection } from "../../engine/setup-fields";
import { packsProblem, playersProblem, type SetupProblem } from "../../engine/setup-problems";
import { Segmented, Stepper } from "../../engine/ui";
import type { Translate } from "../../i18n/use-t";
import { useT } from "../../i18n/use-t";
import { useNhieConfig, type NhieConfig } from "./config-store";
import { NHIE_ID, NHIE_KINDS } from "./constants";
import { MAX_FINGERS, MIN_FINGERS, NHIE_MODES } from "./logic";

// Classic mode is just cards, so it only needs players when fingers are counted.
export function nhieSetupProblems(t: Translate, players: readonly Player[], config: NhieConfig): SetupProblem[] {
  const problems = [config.mode === "fingers" ? playersProblem(t, players) : null, packsProblem(t, config.packIds)];
  return problems.filter((problem) => problem !== null);
}

export function NhieSetupScreen() {
  const t = useT();
  const navigate = useNavigate();
  const players = usePlayersStore((state) => state.players);
  const config = useNhieConfig();
  const fingers = config.mode === "fingers";
  const packsStep = fingers ? 3 : 2;

  return (
    <SetupLayout
      problems={nhieSetupProblems(t, players, config)}
      onStart={() => navigate(`/play/${NHIE_ID}`)}
      playerCount={fingers ? players.length : undefined}
      packCount={config.packIds?.length ?? 0}
    >
      <SetupSection number={1} title={t("nhie.setup.mode")}>
        <Segmented
          ariaLabel={t("nhie.setup.mode")}
          options={NHIE_MODES.map((mode) => ({ value: mode, label: t(`nhie.mode.${mode}`) }))}
          value={config.mode}
          onChange={(mode) => config.update({ mode })}
        />
        <p className="mt-2 text-sm text-muted">{t(`nhie.mode.${config.mode}Help`)}</p>
        {fingers && (
          <OptionGroup label={t("nhie.setup.fingers")}>
            <Stepper
              label={t("nhie.setup.fingers")}
              value={config.fingers}
              min={MIN_FINGERS}
              max={MAX_FINGERS}
              onChange={(value) => config.update({ fingers: value })}
            />
          </OptionGroup>
        )}
      </SetupSection>
      {fingers && (
        <SetupSection number={2} step="players" title={t("setup.step.players")}>
          <PlayersPanel />
        </SetupSection>
      )}
      <SetupSection number={packsStep} step="packs" title={t("picker.title")}>
        <ContentPicker gameId={NHIE_ID} kinds={NHIE_KINDS} selectedIds={config.packIds} onChange={config.setPackIds} />
      </SetupSection>
    </SetupLayout>
  );
}
