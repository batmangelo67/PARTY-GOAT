import { useSelectedPacks } from "../../content/use-selected-packs";
import { usePlayersStore } from "../../engine/players-store";
import { SetupLayout, SetupPlayers } from "../../engine/setup-blocks";
import { basicSetupProblems } from "../../engine/setup-fields";
import { Section, Segmented, Toggle } from "../../engine/ui";
import { useT } from "../../i18n/use-t";
import { useBombConfig } from "./config-store";
import { BOMB_ID } from "./constants";
import { CATEGORY_MODES } from "./logic";

export function BombSetupScreen() {
  const t = useT();
  const players = usePlayersStore((state) => state.players);
  const config = useBombConfig();
  const packs = useSelectedPacks(BOMB_ID, "prompts", config.packIds);

  return (
    <SetupLayout
      title={t("bomb.name")}
      gameId={BOMB_ID}
      problems={basicSetupProblems(t, players, packs.length)}
      packs={packs}
      isMix={config.packIds === null}
      players={<SetupPlayers />}
      more={
        <>
          <Section title={t("bomb.setup.categoryMode")}>
            <Segmented
              ariaLabel={t("bomb.setup.categoryMode")}
              options={CATEGORY_MODES.map((mode) => ({ value: mode, label: t(`bomb.category.${mode}`) }))}
              value={config.categoryMode}
              onChange={(categoryMode) => config.update({ categoryMode })}
            />
            <p className="mt-2 text-sm text-muted">{t(`bomb.category.${config.categoryMode}Help`)}</p>
          </Section>
          <div className="mt-6">
            <Toggle label={t("bomb.setup.showExample")} checked={config.showExample} onChange={(showExample) => config.update({ showExample })} />
          </div>
        </>
      }
    >
      <p className="text-sm text-muted">{t("bomb.fuse.auto")}</p>
    </SetupLayout>
  );
}
