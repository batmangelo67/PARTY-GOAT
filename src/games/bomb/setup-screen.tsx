import { useNavigate } from "react-router";
import { ContentPicker } from "../../engine/content-picker";
import { usePlayersStore } from "../../engine/players-store";
import { OptionGroup, PlayersPanel, SetupLayout, SetupSection } from "../../engine/setup-fields";
import { basicSetupProblems } from "../../engine/setup-problems";
import { Segmented, Toggle } from "../../engine/ui";
import { useT } from "../../i18n/use-t";
import { useBombConfig } from "./config-store";
import { BOMB_ID, BOMB_KINDS } from "./constants";
import { CATEGORY_MODES, FUSE_LENGTHS, FUSE_RANGES_SECONDS } from "./logic";

export function BombSetupScreen() {
  const t = useT();
  const navigate = useNavigate();
  const players = usePlayersStore((state) => state.players);
  const config = useBombConfig();
  const [min, max] = FUSE_RANGES_SECONDS[config.fuseLength];

  return (
    <SetupLayout
      problems={basicSetupProblems(t, players, config.packIds)}
      onStart={() => navigate(`/play/${BOMB_ID}`)}
      playerCount={players.length}
      packCount={config.packIds?.length ?? 0}
    >
      <SetupSection number={1} step="players" title={t("setup.step.players")}>
        <PlayersPanel />
      </SetupSection>
      <SetupSection number={2} step="packs" title={t("picker.title")}>
        <ContentPicker gameId={BOMB_ID} kinds={BOMB_KINDS} selectedIds={config.packIds} onChange={config.setPackIds} />
      </SetupSection>
      <SetupSection number={3} title={t("setup.step.options")}>
        <OptionGroup label={t("bomb.setup.fuse")} help={t("bomb.fuse.range", { min, max })}>
          <Segmented
            ariaLabel={t("bomb.setup.fuse")}
            options={FUSE_LENGTHS.map((length) => ({ value: length, label: t(`bomb.fuse.${length}`) }))}
            value={config.fuseLength}
            onChange={(fuseLength) => config.update({ fuseLength })}
          />
        </OptionGroup>
        <OptionGroup label={t("bomb.setup.categoryMode")} help={t(`bomb.category.${config.categoryMode}Help`)}>
          <Segmented
            ariaLabel={t("bomb.setup.categoryMode")}
            options={CATEGORY_MODES.map((mode) => ({ value: mode, label: t(`bomb.category.${mode}`) }))}
            value={config.categoryMode}
            onChange={(categoryMode) => config.update({ categoryMode })}
          />
        </OptionGroup>
        <div className="mt-5">
          <Toggle label={t("bomb.setup.showExample")} checked={config.showExample} onChange={(showExample) => config.update({ showExample })} />
        </div>
      </SetupSection>
    </SetupLayout>
  );
}
