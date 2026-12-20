import { useNavigate } from "react-router";
import { ContentPicker } from "../../engine/content-picker";
import { usePlayersStore } from "../../engine/players-store";
import { clampHiddenRoleCount, maxHiddenRoles } from "../../engine/roles";
import { DiscussionTimerField, OptionGroup, PlayersPanel, SetupLayout, SetupSection } from "../../engine/setup-fields";
import { basicSetupProblems } from "../../engine/setup-problems";
import { Segmented, Stepper, Toggle } from "../../engine/ui";
import { useT } from "../../i18n/use-t";
import { useLiarConfig } from "./config-store";
import { LIAR_ID, LIAR_KINDS } from "./constants";
import { ANSWER_MODES } from "./logic";

export function LiarSetupScreen() {
  const t = useT();
  const navigate = useNavigate();
  const players = usePlayersStore((state) => state.players);
  const config = useLiarConfig();
  const liarCount = clampHiddenRoleCount(config.liarCount, players.length);
  const answerOptions = ANSWER_MODES.map((mode) => ({ value: mode, label: t(`liar.answer.${mode}`) }));

  const start = () => {
    config.update({ liarCount });
    navigate(`/play/${LIAR_ID}`);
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
        <ContentPicker gameId={LIAR_ID} kinds={LIAR_KINDS} selectedIds={config.packIds} onChange={config.setPackIds} />
      </SetupSection>
      <SetupSection number={3} title={t("setup.step.options")}>
        <OptionGroup label={t("liar.setup.liarCount")}>
          <Stepper
            label={t("liar.setup.liarCount")}
            value={liarCount}
            min={1}
            max={maxHiddenRoles(players.length)}
            onChange={(value) => config.update({ liarCount: value })}
          />
        </OptionGroup>
        <OptionGroup label={t("liar.setup.answerMode")} help={t(`liar.answer.${config.answerMode}Help`)}>
          <Segmented
            ariaLabel={t("liar.setup.answerMode")}
            options={answerOptions}
            value={config.answerMode}
            onChange={(answerMode) => config.update({ answerMode })}
          />
        </OptionGroup>
        <OptionGroup label={t("setup.timer")}>
          <DiscussionTimerField value={config.minutes} onChange={(minutes) => config.update({ minutes })} />
        </OptionGroup>
        <div className="mt-5">
          <Toggle label={t("liar.setup.liarKnows")} checked={config.liarKnows} onChange={(liarKnows) => config.update({ liarKnows })} />
        </div>
      </SetupSection>
    </SetupLayout>
  );
}
