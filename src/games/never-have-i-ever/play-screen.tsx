import { Celebration } from "../../art/celebration";
import { useState } from "react";
import { Navigate } from "react-router";
import { MIN_PLAYERS } from "../../app/constants";
import { useSelectedPacks } from "../../content/use-selected-packs";
import { isMarked, toggleMark, type CardMarks } from "../../engine/card-marks";
import { usePlayersStore } from "../../engine/players-store";
import { rankByScore } from "../../engine/ranking";
import { useScoreboardStore } from "../../engine/scoreboard-store";
import { playCue } from "../../engine/sound";
import { Button, Screen, Section } from "../../engine/ui";
import { FinalRanking, playerRow } from "../../engine/final-ranking";
import { NightPoints } from "../../engine/night-points";
import { winnerIds, winPoints } from "../../engine/night-scores";
import { PlayerAvatar } from "../../engine/player-avatar";
import { PromptCardScreen } from "../../engine/prompt-card-screen";
import { useCardDeck } from "../../engine/use-card-deck";
import { useLeaveGame } from "../../engine/use-leave-game";
import { useT } from "../../i18n/use-t";
import { useNhieConfig } from "./config-store";
import { NHIE_ID } from "./constants";
import { canTap, fingersLeft, isGameOver } from "./logic";

const SETUP_PATH = `/play/${NHIE_ID}/setup`;

export function NhiePlayScreen() {
  const t = useT();
  const leave = useLeaveGame();
  const players = usePlayersStore((state) => state.players);
  const config = useNhieConfig();
  const packs = useSelectedPacks(NHIE_ID, "prompts", config.packIds);
  const fingersMode = config.mode === "fingers";
  const valid = packs.length > 0 && (!fingersMode || players.length >= MIN_PLAYERS);

  const deck = useCardDeck(packs, valid);
  const { index, forward } = deck;
  const [taps, setTaps] = useState<CardMarks>([]);
  const addPoints = useScoreboardStore((state) => state.addPoints);
  const [ended, setEnded] = useState(false);

  if (!valid) return <Navigate to={SETUP_PATH} replace />;

  const playerIds = players.map((p) => p.id);
  const fingers = fingersLeft(config.fingers, playerIds, taps);

  const tap = (playerId: string) => {
    playCue("tap");
    const next = toggleMark(taps, index, playerId);
    setTaps(next);
    const left = fingersLeft(config.fingers, playerIds, next);
    if (isGameOver(left)) endGame(left);
  };

  const endGame = (left = fingers) => {
    playCue("win");
    addPoints(winPoints(winnerIds(rankByScore(players, left))));
    setEnded(true);
  };

  const newGame = () => {
    setTaps([]);
    setEnded(false);
    void forward();
  };

  if (ended) {
    const ranking = rankByScore(players, fingers);
    const leaders = ranking.filter((row) => row.rank === 1);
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
        <h1 className="pt-2 text-center text-4xl font-black">{t("nhie.over.title")}</h1>
        <p className="mt-2 text-center text-xl font-bold text-accent">
          {leaders.length === 1 ? t("nhie.over.winner", { name: leaders[0]!.player.name }) : t("nhie.over.draw")}
        </p>
        <NightPoints names={winnerIds(ranking).map((id) => players.find((p) => p.id === id)?.name ?? "?")} />
        <Section title={t("scoreboard.title")}>
          <FinalRanking
            rows={ranking.map((row) => ({
              ...playerRow(row.player),
              rank: row.rank,
              value: t("nhie.over.fingers", { count: row.score }),
              dimmed: row.score === 0,
            }))}
          />
        </Section>
      </Screen>
    );
  }

  return (
    <PromptCardScreen deck={deck} labels={{ card: "nhie.play.card", next: "nhie.play.next", back: "nhie.play.back", end: "nhie.play.end" }} onEnd={() => (fingersMode ? endGame() : leave("setup"))}>
      {fingersMode && (
        <Section title={t("nhie.play.help")}>
          <div className="grid grid-cols-2 gap-2">
            {players.map((player) => {
              const tapped = isMarked(taps, index, player.id);
              const out = (fingers[player.id] ?? 0) === 0 && !tapped;
              return (
                <button
                  key={player.id}
                  type="button"
                  aria-pressed={tapped}
                  disabled={!canTap(fingers, taps, index, player.id)}
                  onClick={() => tap(player.id)}
                  className={`flex min-h-16 items-center gap-2 rounded-2xl px-3 text-left transition active:scale-[0.98] disabled:opacity-40 ${
                    tapped ? "bg-danger/20 ring-2 ring-danger" : "bg-panel"
                  }`}
                >
                  <PlayerAvatar player={player} size={32} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-lg font-bold">{player.name}</span>
                    <span className="text-sm text-muted">
                      {out ? t("nhie.play.out") : t("nhie.play.fingers", { count: fingers[player.id] ?? 0 })}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </Section>
      )}
    </PromptCardScreen>
  );
}
