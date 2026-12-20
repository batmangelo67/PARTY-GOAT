import type { CSSProperties } from "react";
import { Link } from "react-router";
import { ThreeStage, type ArtLoader } from "../art/three-stage";
import { usePlayersStore } from "../engine/players-store";
import { playCue, unlockAudio } from "../engine/sound";
import { PlayerAvatar, Screen } from "../engine/ui";
import { GAMES } from "../games/registry";
import type { GameDefinition } from "../games/types";
import { useT } from "../i18n/use-t";
import { APP_NAME } from "./constants";

const loadGoat: ArtLoader<undefined> = () => import("../art/goat-art").then((module) => module.buildGoatArt);
const TILE_STAGGER_MS = 70;
const AVATAR_PREVIEW = 5;

function bleat() {
  unlockAudio();
  playCue("bleat");
}

function GameTile({ game, index }: { game: GameDefinition; index: number }) {
  const t = useT();
  const style: CSSProperties = {
    animationDelay: `${120 + index * TILE_STAGGER_MS}ms`,
    backgroundImage: `linear-gradient(160deg, ${game.color}38 0%, ${game.color}0d 55%, transparent 100%)`,
  };
  return (
    <Link
      to={`/play/${game.id}/setup`}
      style={style}
      className="rise-in press relative flex min-h-48 flex-col justify-between overflow-hidden rounded-card border border-line/70 bg-panel p-4 active:bg-raised"
    >
      <span
        aria-hidden
        className="flex h-14 w-14 items-center justify-center rounded-2xl text-3xl shadow-chunky"
        style={{ backgroundColor: `${game.color}2e`, boxShadow: `inset 0 0 0 2px ${game.color}66` }}
      >
        {game.icon}
      </span>
      <span>
        <span className="block text-xl font-black leading-tight" style={{ color: game.color }}>
          {t(game.nameKey)}
        </span>
        <span className="mt-1 line-clamp-3 block text-sm text-muted">{t(game.descriptionKey)}</span>
      </span>
    </Link>
  );
}

function PlayersCard() {
  const t = useT();
  const players = usePlayersStore((state) => state.players);
  const extra = players.length - AVATAR_PREVIEW;
  return (
    <Link to="/players" className="press flex min-h-tap items-center gap-3 rounded-2xl border border-line/70 bg-panel px-4 py-3 active:bg-raised">
      {players.length > 0 ? (
        <span className="flex -space-x-2" aria-hidden>
          {players.slice(0, AVATAR_PREVIEW).map((player, seat) => (
            <span key={player.id} className="rounded-full ring-2 ring-panel">
              <PlayerAvatar name={player.name} seat={seat} size="sm" />
            </span>
          ))}
          {extra > 0 && (
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-raised text-xs font-black ring-2 ring-panel">+{extra}</span>
          )}
        </span>
      ) : (
        <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-lg font-black text-accent-ink">
          +
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{t("home.players")}</span>
        <span className="block truncate text-sm text-muted">
          {players.length > 0 ? t("home.playersSummary", { count: players.length }) : t("home.noPlayers")}
        </span>
      </span>
      <span aria-hidden className="text-xl text-muted">
        →
      </span>
    </Link>
  );
}

export function HomeScreen() {
  const t = useT();
  return (
    <Screen accent="#d7ff3e">
      <div className="relative -mx-4">
        <ThreeStage
          load={loadGoat}
          params={undefined}
          onTap={bleat}
          cameraZ={6.2}
          className="h-[30dvh] min-h-52 w-full cursor-pointer"
          fallback={<span className="text-8xl">🐐</span>}
        />
        <span className="pointer-events-none absolute bottom-1 right-5 text-xs font-semibold text-muted/70">{t("home.goatHint")}</span>
      </div>
      <div className="rise-in text-center">
        <h1 className="text-5xl font-black leading-none tracking-tighter text-accent drop-shadow-[0_4px_0_rgba(0,0,0,0.45)]">{APP_NAME}</h1>
        <p className="mt-2 text-lg text-muted">{t("home.tagline")}</p>
      </div>
      <div className="rise-in mt-6 [animation-delay:80ms]">
        <PlayersCard />
      </div>
      <h2 className="mt-6 text-sm font-bold uppercase tracking-widest text-muted">{t("home.pickGame")}</h2>
      <nav className="mt-3 grid grid-cols-2 gap-3">
        {GAMES.map((game, index) => (
          <GameTile key={game.id} game={game} index={index} />
        ))}
      </nav>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Link to="/packs" className="press flex min-h-tap items-center justify-center gap-2 rounded-2xl bg-panel px-3 font-bold active:bg-raised">
          <span aria-hidden>🗂️</span>
          {t("home.packs")}
        </Link>
        <Link to="/settings" className="press flex min-h-tap items-center justify-center gap-2 rounded-2xl bg-panel px-3 text-center font-bold active:bg-raised">
          <span aria-hidden>⚙️</span>
          {t("home.settings")}
        </Link>
      </div>
    </Screen>
  );
}
