import { useState } from "react";
import { useT } from "../i18n/use-t";
import { PlayerEditor } from "../engine/player-editor";
import { Scoreboard } from "../engine/scoreboard";
import { useScoreboardStore } from "../engine/scoreboard-store";
import { ConfirmSheet } from "../engine/sheet";
import { Button, Screen, Section } from "../engine/ui";

export function PlayersScreen() {
  const t = useT();
  const resetScores = useScoreboardStore((state) => state.resetScores);
  const hasScores = useScoreboardStore((state) => Object.keys(state.scores).length > 0);
  const [confirming, setConfirming] = useState(false);
  const reset = () => {
    resetScores();
    setConfirming(false);
  };
  return (
    <Screen title={t("players.title")} backTo="/">
      <PlayerEditor />
      <Section title={t("scoreboard.tonight")}>
        <Scoreboard />
        <p className="mt-2 text-sm text-muted">{t("scoreboard.help")}</p>
        {hasScores && (
          <Button variant="ghost" className="mt-2" onClick={() => setConfirming(true)}>
            {t("scoreboard.reset")}
          </Button>
        )}
      </Section>
      {confirming && (
        <ConfirmSheet title={t("scoreboard.reset")} confirmLabel={t("scoreboard.reset")} onConfirm={reset} onCancel={() => setConfirming(false)}>
          {t("scoreboard.resetConfirm")}
        </ConfirmSheet>
      )}
    </Screen>
  );
}
