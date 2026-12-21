import { Celebration } from "../../art/celebration";
import { useState } from "react";
import { Navigate } from "react-router";
import { MIN_PLAYERS } from "../../app/constants";
import { useSelectedPacks } from "../../content/use-selected-packs";
import { countMarks, isMarked, toggleMark, type CardMarks } from "../../engine/card-marks";
import { usePlayersStore } from "../../engine/players-store";
import { rankByScore } from "../../engine/ranking";
import { playCue } from "../../engine/sound";
import { Button, Screen, Section } from "../../engine/ui";
import { CountIn } from "../../engine/count-in";
import { FinalRanking, playerRow } from "../../engine/final-ranking";
import { PlayerAvatar } from "../../engine/player-avatar";
import { PromptCardScreen } from "../../engine/prompt-card-screen";
import { useCardDeck } from "../../engine/use-card-deck";
import { useLeaveGame } from "../../engine/use-leave-game";
import { useT } from "../../i18n/use-t";
import { useMltConfig } from "./config-store";
import { MLT_ID } from "./constants";

const SETUP_PATH = `/play/${MLT_ID}/setup`;

export function MltPlayScreen() {
  const t = useT();
  const leave = useLeaveGame();
  const players = usePlayersStore((state) => state.players);
  const config = useMltConfig();
  const packs = useSelectedPacks(MLT_ID, "prompts", config.packIds);
  const valid = packs.length > 0 && (!config.tally || players.length >= MIN_PLAYERS);

  const deck = useCardDeck(packs, valid);
  const { index, forward } = deck;
  const [picks, setPicks] = useState<CardMarks>([]);
  const [ended, setEnded] = useState(false);

  if (!valid) return <Navigate to={SETUP_PATH} replace />;

  const endGame = () => {
    playCue("win");
    setEnded(true);
  };

  const newGame = () => {
    setPicks([]);
    setEnded(false);
    void forward();
  };

  if (ended) {
    const ranking = rankByScore(players, countMarks(picks, players.map((p) => p.id)));
    return (
      <Screen settled
        footer={
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={() => leave("setup")}>
              {t("common.backToSetup")}
            </Button>
            <Button onClick={newGame}>{t("common.newGame")}</Button>
          </div>
        }
      >
        <Celebration mood="party" />
        <h1 className="pt-2 text-center text-4xl font-black">{t("mlt.over.title")}</h1>
        <p className="mt-2 text-center text-lg text-muted">{t("mlt.over.help")}</p>
        <Section title={t("scoreboard.title")}>
          <FinalRanking
            rows={ranking.map((row) => ({
              ...playerRow(row.player),
              rank: row.rank,
              value: t("mlt.over.picked", { count: row.score }),
              dimmed: row.score === 0,
            }))}
          />
        </Section>
      </Screen>
    );
  }

  return (
    <PromptCardScreen deck={deck} labels={{ card: "mlt.play.card", next: "mlt.play.next", back: "mlt.play.back", end: "mlt.play.end" }} onEnd={() => (config.tally ? endGame() : leave("setup"))}>
      <div className="mt-6">
        <CountIn goLabel={t("mlt.play.go")} />
      </div>
      {config.tally && (
        <Section title={t("mlt.play.help")}>
          <div className="grid grid-cols-2 gap-2">
            {players.map((player) => {
              const picked = isMarked(picks, index, player.id);
              return (
                <button
                  key={player.id}
                  type="button"
                  aria-pressed={picked}
                  onClick={() => {
                    playCue("tap");
                    setPicks(toggleMark(picks, index, player.id));
                  }}
                  className={`flex min-h-16 items-center gap-2 rounded-2xl px-3 text-left transition active:scale-[0.98] ${
                    picked ? "bg-accent/20 ring-2 ring-accent" : "bg-panel"
                  }`}
                >
                  <PlayerAvatar player={player} size={32} />
                  <span className="min-w-0 flex-1 truncate text-lg font-bold">{player.name}</span>
                </button>
              );
            })}
          </div>
        </Section>
      )}
    </PromptCardScreen>
  );
}
