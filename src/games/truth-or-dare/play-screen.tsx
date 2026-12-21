import { Celebration } from "../../art/celebration";
import { useState } from "react";
import { Navigate } from "react-router";
import { MIN_PLAYERS } from "../../app/constants";
import { useSelectedPacks } from "../../content/use-selected-packs";
import { drawItem } from "../../engine/draw-item";
import { errorMessage, logError } from "../../engine/logger";
import { FinalRanking, playerRow } from "../../engine/final-ranking";
import { NightPoints } from "../../engine/night-points";
import { winnerIds, winPoints } from "../../engine/night-scores";
import { PlayerAvatar } from "../../engine/player-avatar";
import { usePlayersStore } from "../../engine/players-store";
import { pick, randomInt } from "../../engine/random";
import { rankByScore } from "../../engine/ranking";
import { useScoreboardStore } from "../../engine/scoreboard-store";
import { playCue } from "../../engine/sound";
import { BigCard, Button, Notice, Screen, Section } from "../../engine/ui";
import { useLeaveGame } from "../../engine/use-leave-game";
import { useT } from "../../i18n/use-t";
import { useTodConfig } from "./config-store";
import { TOD_ID } from "./constants";
import { braveryScores, fitsChoice, hasCardsFor, nextPlayerIndex, recordOutcome, TOD_CHOICES, type TodChoice, type TodOutcome, type TodStats } from "./logic";

const SETUP_PATH = `/play/${TOD_ID}/setup`;

// Two equal choices, so both are loud: truth in the action colour, dare in the game's.
const CHOICE_CLASS: Record<TodChoice, string> = { truth: "bg-accent text-accent-ink", dare: "bg-game text-ink" };

interface DrawnCard {
  id: string;
  text: string;
  choice: TodChoice;
}

export function TodPlayScreen() {
  const t = useT();
  const leave = useLeaveGame();
  const players = usePlayersStore((state) => state.players);
  const config = useTodConfig();
  const packs = useSelectedPacks(TOD_ID, "prompts", config.packIds);
  const valid = packs.length > 0 && players.length >= MIN_PLAYERS;

  const [turn, setTurn] = useState(() => randomInt(Math.max(players.length, 1)));
  const [card, setCard] = useState<DrawnCard | null>(null);
  const [stats, setStats] = useState<TodStats>({});
  const [drawing, setDrawing] = useState(false);
  const [failure, setFailure] = useState("");
  const addPoints = useScoreboardStore((state) => state.addPoints);
  const [ended, setEnded] = useState(false);

  if (!valid) return <Navigate to={SETUP_PATH} replace />;

  const player = players[turn % players.length]!;

  const choose = async (choice: TodChoice) => {
    setDrawing(true);
    try {
      const { item } = await drawItem<"prompts">(packs, (candidate) => fitsChoice(candidate, choice));
      playCue("reveal");
      setCard({ id: item.id, text: item.text, choice });
      setFailure("");
    } catch (error) {
      logError("Drawing a card", error);
      setFailure(t("error.drawFailed", { reason: errorMessage(error) }));
    } finally {
      setDrawing(false);
    }
  };

  const finishTurn = (outcome: TodOutcome) => {
    playCue("tap");
    setStats(recordOutcome(stats, player.id, outcome));
    setCard(null);
    setTurn(nextPlayerIndex(turn, players.length));
  };

  const ranking = rankByScore(players, braveryScores(stats, players.map((p) => p.id)));
  const winners = winnerIds(ranking);
  const choices = TOD_CHOICES.filter((choice) => hasCardsFor(packs, choice));

  const endGame = () => {
    playCue("win");
    addPoints(winPoints(winners));
    setEnded(true);
  };

  const newGame = () => {
    setStats({});
    setCard(null);
    setTurn(randomInt(players.length));
    setEnded(false);
  };

  if (ended) {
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
        <h1 className="pt-2 text-center text-4xl font-black">{t("tod.over.title")}</h1>
        <p className="mt-2 text-center text-lg text-muted">{t("tod.over.help")}</p>
        <NightPoints names={players.filter((p) => winners.includes(p.id)).map((p) => p.name)} />
        <Section title={t("scoreboard.title")}>
          <FinalRanking
            rows={ranking.map((row) => ({
              ...playerRow(row.player),
              rank: row.rank,
              value: t("tod.over.record", { done: stats[row.player.id]?.done ?? 0, skipped: stats[row.player.id]?.skipped ?? 0 }),
            }))}
          />
        </Section>
      </Screen>
    );
  }

  if (!card) {
    return (
      <Screen
        footer={
          <Button variant="ghost" onClick={endGame}>
            {t("tod.play.end")}
          </Button>
        }
      >
        <div className="flex h-full flex-col justify-center gap-6">
          {failure && <Notice tone="error">❌ {failure}</Notice>}
          <BigCard>
            <p className="text-sm font-bold uppercase tracking-widest text-muted">{t("tod.play.turn")}</p>
            <PlayerAvatar player={player} size={80} className="mt-4" />
            <p className="mt-3 max-w-full break-words text-5xl font-black tracking-tight">{player.name}</p>
          </BigCard>
          <div className="grid grid-cols-2 gap-3">
            {TOD_CHOICES.map((choice) => (
              <button
                key={choice}
                type="button"
                disabled={drawing || !choices.includes(choice)}
                onClick={() => void choose(choice)}
                className={`min-h-28 rounded-card text-3xl font-black tracking-tight shadow-press transition active:translate-y-[3px] active:shadow-none disabled:opacity-40 ${CHOICE_CLASS[choice]}`}
              >
                {t(`tod.choice.${choice}`)}
              </button>
            ))}
          </div>
          {choices.length > 1 && (
            <Button variant="secondary" disabled={drawing} onClick={() => void choose(pick(choices))}>
              {t("tod.choice.random")}
            </Button>
          )}
        </div>
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <div className={`grid gap-2 ${config.allowSkip ? "grid-cols-[1fr_2fr]" : "grid-cols-1"}`}>
          {config.allowSkip && (
            <Button variant="secondary" onClick={() => finishTurn("skipped")}>
              {t("tod.play.skip")}
            </Button>
          )}
          <Button onClick={() => finishTurn("done")}>{t("tod.play.done")}</Button>
        </div>
      }
    >
      <BigCard key={card.id} className="flip-in mt-2 min-h-[46dvh]">
        <p className="text-sm font-bold uppercase tracking-widest text-accent">
          {player.name} · {t(`tod.choice.${card.choice}`)}
        </p>
        <p className="mt-4 text-3xl font-black leading-tight">{card.text}</p>
      </BigCard>
    </Screen>
  );
}
