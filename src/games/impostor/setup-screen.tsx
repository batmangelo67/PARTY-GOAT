import { useNavigate } from "react-router";
import { useSelectedPacks } from "../../content/use-selected-packs";
import { ContentPicker } from "../../engine/content-picker";
import { usePlayersStore } from "../../engine/players-store";
import { clampHiddenRoleCount, maxHiddenRoles } from "../../engine/roles";
import { DiscussionTimerField, OptionGroup, PlayersPanel, SetupLayout, SetupSection } from "../../engine/setup-fields";
import { basicSetupProblems } from "../../engine/setup-problems";
import { Segmented, Stepper, Toggle } from "../../engine/ui";
import { useT } from "../../i18n/use-t";
import { useImpostorConfig } from "./config-store";
import { IMPOSTOR_ID, IMPOSTOR_KINDS } from "./constants";
import { CLUE_MODES, countHints } from "./logic";

export function ImpostorSetupScreen() {
  const t = useT();
  const navigate = useNavigate();
  const players = usePlayersStore((state) => state.players);
  const config = useImpostorConfig();
  const packs = useSelectedPacks("words", config.packIds);
  const impostorCount = clampHiddenRoleCount(config.impostorCount, players.length);
  const hints = countHints(packs);
  const clueOptions = CLUE_MODES.map((mode) => ({ value: mode, label: t(`impostor.clue.${mode}`) }));

  const start = () => {
    config.update({ impostorCount });
    navigate(`/play/${IMPOSTOR_ID}`);
  };

  return (
    <SetupLayout
      problems={basicSetupProblems(t, players, config.packIds)}
      onStart={start}
      playerCount={players.length}
      packCount={config.packIds?.length ?? 0}
    >
      <SetupSection number={1} step="players" title={t("setup.step.players")}>
        <PlayersPanel />
      </SetupSection>
      <SetupSection number={2} step="packs" title={t("picker.title")}>
        <ContentPicker gameId={IMPOSTOR_ID} kinds={IMPOSTOR_KINDS} selectedIds={config.packIds} onChange={config.setPackIds} />
      </SetupSection>
      <SetupSection number={3} title={t("setup.step.options")}>
        <OptionGroup label={t("impostor.setup.impostorCount")}>
          <Stepper
            label={t("impostor.setup.impostorCount")}
            value={impostorCount}
            min={1}
            max={maxHiddenRoles(players.length)}
            onChange={(value) => config.update({ impostorCount: value })}
          />
        </OptionGroup>
        <OptionGroup
          label={t("impostor.setup.clueMode")}
          help={
            <>
              <p>{t(`impostor.clue.${config.clueMode}Help`)}</p>
              {hints.total > 0 && <p className="mt-1">{t("impostor.setup.hintCoverage", hints)}</p>}
            </>
          }
        >
          <Segmented
            ariaLabel={t("impostor.setup.clueMode")}
            options={clueOptions}
            value={config.clueMode}
            onChange={(clueMode) => config.update({ clueMode })}
          />
        </OptionGroup>
        <OptionGroup label={t("setup.timer")}>
          <DiscussionTimerField value={config.minutes} onChange={(minutes) => config.update({ minutes })} />
        </OptionGroup>
        <div className="mt-5 flex flex-col gap-2">
          <Toggle
            label={t("impostor.setup.knowEachOther")}
            checked={config.knowEachOther}
            onChange={(knowEachOther) => config.update({ knowEachOther })}
          />
          <Toggle label={t("impostor.setup.canGuess")} checked={config.canGuess} onChange={(canGuess) => config.update({ canGuess })} />
        </div>
      </SetupSection>
    </SetupLayout>
  );
}
