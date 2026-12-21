import type { CSSProperties } from "react";
import { Link } from "react-router";
import { GameBadge } from "../art/game-badge";
import { hexToChannels } from "../art/game-theme";
import { Goat } from "../art/goat";
import type { GoatParams } from "../art/goat-scene";
import { ThreeStage, type ArtLoader } from "../art/three-stage";
import { playCue, unlockAudio } from "../engine/sound";
import { useSettingsStore } from "./settings-store";
import { THEMES } from "./themes";
import { leaders } from "../engine/night-scores";
import { AvatarStack } from "../engine/player-avatar";
import { usePlayersStore } from "../engine/players-store";
import { useScoreboardStore } from "../engine/scoreboard-store";
import { Screen, Section } from "../engine/ui";
import { GAMES } from "../games/registry";
import type { GameDefinition } from "../games/types";
import { useT } from "../i18n/use-t";
import { APP_NAME } from "./constants";
import { GoatPickButton } from "./goat-pick";
import { InstallHint } from "./install-hint";
import { PlayAgainCard } from "./play-again-card";

const loadGoat: ArtLoader<GoatParams> = () => import("../art/goat-scene").then((module) => module.buildGoatArt);

function bleat() {
  unlockAudio();
  playCue("bleat");
}

// The mascot in 3D, wearing the theme colour; the flat goat stands in while it loads or without WebGL.
function GoatHero() {
  const t = useT();
  const theme = useSettingsStore((state) => state.theme);
  const params = { hatColor: `rgb(${THEMES[theme].accent.split(" ").join(", ")})` };
  return (
    <div className="relative -mx-4">
      <SettingsLink />
      <ThreeStage
        load={loadGoat}
        params={params}
        onTap={bleat}
        cameraZ={6.2}
        className="h-[28dvh] min-h-48 w-full cursor-pointer"
        fallback={<Goat mood="happy" size={120} className="float text-accent" title={APP_NAME} />}
      />
      <span className="pointer-events-none absolute bottom-1 right-5 text-[13px] font-semibold text-muted">{t("home.goatHint")}</span>
    </div>
  );
}

function GameTile({ game, index }: { game: GameDefinition; index: number }) {
  const t = useT();
  const style = {
    "--game": hexToChannels(game.accent),
    animationDelay: `${index * 35}ms`,
    backgroundImage: "linear-gradient(155deg, rgb(var(--game) / 0.22), transparent 58%)",
  } as CSSProperties;
  return (
    <Link
      to={`/play/${game.id}/setup`}
      style={style}
      className="pop-in flex min-h-36 flex-col gap-3 rounded-card bg-panel p-4 shadow-card ring-1 ring-white/5 transition active:scale-[0.97]"
    >
      <span className="flex items-start justify-between">
        <GameBadge game={game} size={48} />
        <span className="rounded-full bg-ink/50 px-2 py-0.5 text-[13px] font-bold text-muted" aria-label={t("home.minPlayers", { count: game.minPlayers })}>
          {game.minPlayers}+
        </span>
      </span>
      <span>
        <span className="block text-lg font-black leading-tight">{t(game.nameKey)}</span>
        <span className="mt-1 block text-sm leading-snug text-muted">{t(game.taglineKey)}</span>
      </span>
    </Link>
  );
}

// Who is at the table and who leads tonight; opens the player list and the scoreboard.
function PlayersCard() {
  const t = useT();
  const players = usePlayersStore((state) => state.players);
  const scores = useScoreboardStore((state) => state.scores);
  const lead = leaders(players, scores);
  const summary =
    lead.players.length > 0
      ? t("home.leader", { names: lead.players.map((player) => player.name).join(", "), points: lead.points })
      : t("home.playersSummary", { count: players.length });
  return (
    <Link
      to="/players"
      className="flex min-h-16 items-center justify-between gap-3 rounded-2xl bg-panel px-4 py-3 shadow-card ring-1 ring-white/5 active:bg-raised"
    >
      <span className="min-w-0">
        <span className="block font-bold">{t("home.players")}</span>
        <span className="block truncate text-sm text-muted">{players.length > 0 ? summary : t("home.noPlayers")}</span>
      </span>
      {players.length > 0 ? (
        <AvatarStack players={players} />
      ) : (
        <span aria-hidden className="text-3xl font-black text-accent">
          +
        </span>
      )}
    </Link>
  );
}

function SettingsLink() {
  const t = useT();
  return (
    <Link
      to="/settings"
      aria-label={t("home.settings")}
      className="absolute right-4 top-0 z-10 grid h-12 w-12 place-items-center rounded-full bg-panel text-muted active:bg-raised"
    >
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <path d="M4 7h7M17 7h3M4 17h3M13 17h7" />
        <circle cx="14" cy="7" r="2.8" />
        <circle cx="10" cy="17" r="2.8" />
      </svg>
    </Link>
  );
}

export function HomeScreen() {
  const t = useT();
  return (
    <Screen>
      <header>
        <GoatHero />
        <div className="text-center">
          <h1 className="text-[2.75rem] font-black leading-[0.9] tracking-tighter text-accent">{APP_NAME}</h1>
          <p className="mt-2 text-base font-semibold text-muted">{t("home.tagline")}</p>
        </div>
      </header>
      <div className="mt-5 flex flex-col gap-3">
        <InstallHint />
        <PlayAgainCard />
        <PlayersCard />
      </div>
      <Section title={t("home.games")} aside={<GoatPickButton />}>
        <nav className="grid grid-cols-2 gap-3">
          {GAMES.map((game, index) => (
            <GameTile key={game.id} game={game} index={index} />
          ))}
        </nav>
      </Section>
      <Link
        to="/packs"
        className="mt-3 flex min-h-tap items-center justify-between rounded-2xl bg-panel px-4 font-bold shadow-card ring-1 ring-white/5 active:bg-raised"
      >
        {t("home.packs")}
        <span className="text-sm font-normal text-muted">{t("home.packsHelp")}</span>
      </Link>
    </Screen>
  );
}
