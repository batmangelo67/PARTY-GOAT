import { Celebration, Explosion } from "../../art/celebration";
import { useRef, useState, type ButtonHTMLAttributes } from "react";
import { Navigate } from "react-router";
import { MIN_PLAYERS } from "../../app/constants";
import { useSelectedPacks } from "../../content/use-selected-packs";
import { FinalRanking, playerRow } from "../../engine/final-ranking";
import { NightPoints } from "../../engine/night-points";
import { winnerIds, winPoints } from "../../engine/night-scores";
import { PlayerAvatar } from "../../engine/player-avatar";
import { usePlayersStore } from "../../engine/players-store";
import { randomInt } from "../../engine/random";
import { ScoreList } from "../../engine/score-list";
import { useScoreboardStore } from "../../engine/scoreboard-store";
import { playCue, unlockAudio } from "../../engine/sound";
import { Button, Screen, Section } from "../../engine/ui";
import { useLeaveGame } from "../../engine/use-leave-game";
import { useT } from "../../i18n/use-t";
import { ThreeStage, type ArtLoader } from "../../art/three-stage";
import type { BombArtParams } from "./bomb-art";
import { BombVisual } from "./bomb-visual";

import { useBombConfig } from "./config-store";
import { BOMB_ID } from "./constants";
import { useExplosionsStore } from "./explosions-store";
import { rankExplosions, passBomb, pickCategory, startHolder, undoPass, type ExplosionRank, type Fuse, type HolderState } from "./logic";
import { useFuse } from "./use-fuse";
import { useFusePlanner } from "./use-fuse-planner";

const loadBombArt: ArtLoader<BombArtParams> = () => import("./bomb-art").then((module) => module.buildBombArt);

// The 3D bomb; the flat one shows while it loads or without WebGL. It takes the height left on the screen,
// so a long category on a small phone shrinks the bomb instead of pushing it under the buttons.
function Bomb({ beatMs, active }: BombArtParams) {
  return (
    <ThreeStage
      load={loadBombArt}
      params={{ beatMs, active }}
      cameraZ={6.4}
      className="max-h-56 min-h-24 w-full flex-1 basis-24"
      fallback={<BombVisual beatMs={beatMs} active={active} />}
    />
  );
}

const LONG_CATEGORY = 24;

type Phase = "ready" | "running" | "exploded" | "over";

function BigActionButton({ className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`w-full rounded-3xl bg-accent font-black tracking-tight text-accent-ink transition active:scale-[0.98] active:brightness-90 ${className}`}
      {...props}
    />
  );
}

const SETUP_PATH = `/play/${BOMB_ID}/setup`;

export function BombPlayScreen() {
  const t = useT();
  const leave = useLeaveGame();
  const players = usePlayersStore((state) => state.players);
  const config = useBombConfig();
  const packs = useSelectedPacks(BOMB_ID, "prompts", config.packIds);
  const { explosions, addExplosion, resetExplosions } = useExplosionsStore();
  const valid = players.length >= MIN_PLAYERS && packs.length > 0;

  const [phase, setPhase] = useState<Phase>("ready");
  const [category, setCategory] = useState(() => (packs.length > 0 ? pickCategory(packs) : null));
  const [holder, setHolder] = useState<HolderState>(() => startHolder(randomInt(Math.max(players.length, 1))));
  const [fuse, setFuse] = useState<Fuse | null>(null);
  const [finalRanking, setFinalRanking] = useState<ExplosionRank[]>([]);
  const addPoints = useScoreboardStore((state) => state.addPoints);
  const [loserId, setLoserId] = useState("");
  const holderRef = useRef(holder);
  holderRef.current = holder;
  const { planFuseMs, recordExplosion } = useFusePlanner();

  const explode = () => {
    const loser = players[holderRef.current.index];
    recordExplosion(holderRef.current.history.length);
    setFuse(null);
    setPhase("exploded");
    playCue("boom");
    if (loser) {
      setLoserId(loser.id);
      addExplosion(loser.id);
    }
  };
  const tickMs = useFuse(fuse, explode);

  if (!valid || !category) return <Navigate to={SETUP_PATH} replace />;

  const holderName = players[holder.index]?.name ?? "?";
  const skipCategory = () => setCategory(pickCategory(packs, category.itemId));

  const lightFuse = () => {
    unlockAudio();
    setFuse({ startedAt: performance.now(), durationMs: planFuseMs(players.length, category) });
    setPhase("running");
  };

  const nextRound = () => {
    const loserIndex = players.findIndex((p) => p.id === loserId);
    setHolder(startHolder(Math.max(loserIndex, 0)));
    if (config.categoryMode === "eachRound") skipCategory();
    setPhase("ready");
  };

  const newGame = () => {
    resetExplosions();
    setHolder(startHolder(randomInt(players.length)));
    skipCategory();
    setPhase("ready");
  };

  // The tally moves into the final ranking and starts over, so the next game begins from zero.
  const endGame = () => {
    const ranking = rankExplosions(players, explosions);
    playCue("win");
    addPoints(winPoints(winnerIds(ranking)));
    setFinalRanking(ranking);
    resetExplosions();
    setPhase("over");
  };

  const toRows = (ranking: ExplosionRank[]) =>
    ranking.map((row) => ({ ...playerRow(row.player), rank: row.rank, value: `💥 ${row.explosions}` }));
  const winners = finalRanking.filter((row) => winnerIds(finalRanking).includes(row.player.id)).map((row) => row.player.name);

  const titleSize = category.title.length > LONG_CATEGORY ? "text-4xl" : "text-5xl";
  const categoryBlock = (
    <div className="text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-muted">{t("bomb.play.category")}</p>
      <p className={`mt-1 break-words ${titleSize} font-black leading-tight tracking-tight text-accent`}>{category.title}</p>
      {config.showExample && category.example && <p className="mt-2 text-lg text-muted">{t("bomb.play.example", { word: category.example })}</p>}
    </div>
  );

  if (phase === "ready") {
    return (
      <Screen
        footer={
          <div className="flex flex-col gap-2">
            <BigActionButton className="min-h-20 text-3xl" onClick={lightFuse}>
              {t("bomb.play.light")}
            </BigActionButton>
            <Button variant="ghost" onClick={skipCategory}>
              {t("bomb.play.skip")}
            </Button>
          </div>
        }
      >
        <div className="flex min-h-full flex-col items-center justify-center gap-6 py-6">
          {categoryBlock}
          <Bomb beatMs={tickMs} active={false} />
          <p className="text-2xl font-black">{t("bomb.play.starts", { name: holderName })}</p>
          <p className="text-center text-muted">{t("bomb.play.help")}</p>
        </div>
      </Screen>
    );
  }

  if (phase === "running") {
    return (
      <Screen
        footer={
          <div className="flex flex-col gap-2">
            <BigActionButton className="min-h-[22dvh] text-5xl" onClick={() => setHolder(passBomb(holder, players.length))}>
              {t("bomb.play.pass")}
            </BigActionButton>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="ghost" disabled={holder.history.length === 0} onClick={() => setHolder(undoPass(holder))}>
                {t("bomb.play.undo")}
              </Button>
              <Button variant="ghost" onClick={skipCategory}>
                {t("bomb.play.skip")}
              </Button>
            </div>
          </div>
        }
      >
        <div className="flex min-h-full flex-col items-center justify-center gap-3 py-2">
          {categoryBlock}
          <p key={holder.index} className="pop-in flex items-center justify-center gap-3 text-center text-3xl font-black">
            {players[holder.index] && <PlayerAvatar player={players[holder.index]!} size={44} />}
            {t("bomb.play.holder", { name: holderName })}
          </p>
          <Bomb beatMs={tickMs} active />
        </div>
      </Screen>
    );
  }

  if (phase === "exploded") {
    return (
      <Screen settled
        className="flash-white"
        footer={
          <div className="flex flex-col gap-2">
            <Button onClick={nextRound}>{t("bomb.boom.next")}</Button>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="secondary" onClick={endGame}>
                {t("bomb.boom.end")}
              </Button>
              <Button variant="ghost" onClick={() => leave("setup")}>
                {t("common.backToSetup")}
              </Button>
            </div>
          </div>
        }
      >
        <Explosion />
        <h1 className="pop-in pt-2 text-center text-5xl font-black leading-tight text-danger">
          {t("bomb.boom.title", { name: players.find((p) => p.id === loserId)?.name ?? "?" })}
        </h1>
        <Section title={t("bomb.boom.scores")}>
          <ScoreList rows={toRows(rankExplosions(players, explosions))} />
        </Section>
      </Screen>
    );
  }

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
      <h1 className="pt-2 text-center text-4xl font-black">{t("bomb.over.title")}</h1>
      <p className="mt-2 text-center text-xl font-bold text-accent">
        {winners.length === 0 ? t("bomb.over.draw") : winners.length === 1 ? t("bomb.over.winner", { name: winners[0]! }) : t("bomb.over.winners", { names: winners.join(", ") })}
      </p>
      <NightPoints names={winners} />
      <Section title={t("bomb.boom.scores")}>
        <FinalRanking rows={toRows(finalRanking)} />
      </Section>
    </Screen>
  );
}
