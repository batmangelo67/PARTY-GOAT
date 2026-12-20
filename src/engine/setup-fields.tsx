import { useState, type ReactNode } from "react";
import { DISCUSSION_MINUTES_OPTIONS, MIN_PLAYERS } from "../app/constants";
import { ThreeStage } from "../art/three-stage";
import { useT } from "../i18n/use-t";
import { useCurrentGame } from "./game-context";
import { PlayerEditor } from "./player-editor";
import { usePlayersStore } from "./players-store";
import { setupStepId, type SetupProblem, type SetupStep } from "./setup-problems";
import { unlockAudio } from "./sound";
import { Button, PlayerAvatar, Screen, Segmented } from "./ui";

export type DiscussionMinutes = (typeof DISCUSSION_MINUTES_OPTIONS)[number];

const NUDGE_MS = 500;

export function DiscussionTimerField({ value, onChange }: { value: DiscussionMinutes; onChange: (v: DiscussionMinutes) => void }) {
  const t = useT();
  const options = DISCUSSION_MINUTES_OPTIONS.map((n) => ({ value: n, label: n === 0 ? t("common.off") : t("common.minutes", { n }) }));
  return <Segmented ariaLabel={t("setup.timer")} options={options} value={value} onChange={onChange} />;
}

// Scrolls to the step that blocks the start, shakes it, and puts the cursor in its first field.
function revealStep(step: SetupStep): void {
  const section = document.getElementById(setupStepId(step));
  if (!section) return;
  section.scrollIntoView({ behavior: "smooth", block: "start" });
  section.classList.remove("nudge");
  void section.offsetWidth;
  section.classList.add("nudge");
  window.setTimeout(() => section.classList.remove("nudge"), NUDGE_MS);
  section.querySelector<HTMLInputElement>("input:not([disabled])")?.focus({ preventScroll: true });
}

interface StartBarProps {
  problems: SetupProblem[];
  onStart: () => void;
  playerCount?: number;
  packCount: number;
}

function StartBar({ problems, onStart, playerCount, packCount }: StartBarProps) {
  const t = useT();
  const blocker = problems[0];
  const summary = [
    playerCount !== undefined ? t("setup.summaryPlayers", { count: playerCount }) : null,
    t("setup.summaryPacks", { count: packCount }),
  ].filter(Boolean);
  const press = () => {
    unlockAudio();
    if (blocker) revealStep(blocker.step);
    else onStart();
  };
  return (
    <div className="flex flex-col gap-2">
      <p className="text-center text-sm font-semibold text-muted">{summary.join(" · ")}</p>
      <Button variant={blocker ? "secondary" : "primary"} className={blocker ? "" : "min-h-16 text-xl"} onClick={press}>
        {blocker ? blocker.action : t("setup.start")}
      </Button>
    </div>
  );
}

function SetupHero() {
  const t = useT();
  const game = useCurrentGame();
  return (
    <div className="flex flex-col items-center text-center">
      <ThreeStage
        load={game.loadArt}
        params={undefined}
        className="h-44 w-full"
        fallback={<span className="text-7xl">{game.icon}</span>}
      />
      <h1 className="rise-in -mt-1 text-4xl font-black tracking-tight" style={{ color: game.color }}>
        {t(game.nameKey)}
      </h1>
      <p className="rise-in text-balance mt-2 max-w-sm text-muted [animation-delay:60ms]">{t(game.descriptionKey)}</p>
    </div>
  );
}

interface SetupLayoutProps {
  problems: SetupProblem[];
  onStart: () => void;
  packCount: number;
  // Leave out when this mode doesn't use players, so the summary skips them.
  playerCount?: number;
  children: ReactNode;
}

// Shared setup flow: game art and intro, numbered steps, and a start button that points at what's missing.
export function SetupLayout({ problems, onStart, packCount, playerCount, children }: SetupLayoutProps) {
  const game = useCurrentGame();
  return (
    <Screen
      backTo="/"
      accent={game.color}
      footer={<StartBar problems={problems} onStart={onStart} playerCount={playerCount} packCount={packCount} />}
    >
      <SetupHero />
      {children}
    </Screen>
  );
}

interface SetupSectionProps {
  number: number;
  title: ReactNode;
  step?: SetupStep;
  aside?: ReactNode;
  children: ReactNode;
}

export function SetupSection({ number, title, step, aside, children }: SetupSectionProps) {
  const game = useCurrentGame();
  return (
    <section id={step ? setupStepId(step) : undefined} className="mt-7 scroll-mt-4">
      <div className="mb-3 flex items-center gap-3">
        <span
          aria-hidden
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-black text-ink"
          style={{ backgroundColor: game.color }}
        >
          {number}
        </span>
        <h2 className="flex-1 text-lg font-black tracking-tight">{title}</h2>
        {aside && <span className="text-sm text-muted">{aside}</span>}
      </div>
      {children}
    </section>
  );
}

// Compact list of who's playing; opens the editor when there aren't enough players yet.
export function PlayersPanel() {
  const t = useT();
  const players = usePlayersStore((state) => state.players);
  const tooFew = players.length < MIN_PLAYERS;
  const [editing, setEditing] = useState(tooFew);

  if (editing || tooFew) {
    return (
      <div className="flex flex-col gap-3">
        <PlayerEditor />
        {!tooFew && (
          <Button variant="secondary" onClick={() => setEditing(false)}>
            {t("setup.playersDone")}
          </Button>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      aria-label={t("setup.editPlayers")}
      className="press flex w-full flex-wrap items-center gap-2 rounded-2xl bg-panel p-3 text-left active:bg-raised"
    >
      {players.map((player, seat) => (
        <span key={player.id} className="flex items-center gap-2 rounded-full bg-raised py-1 pl-1 pr-3">
          <PlayerAvatar name={player.name} seat={seat} size="sm" />
          <span className="max-w-[8rem] truncate font-bold">{player.name}</span>
        </span>
      ))}
      <span className="ml-auto rounded-full px-3 py-1 text-sm font-bold text-accent">{t("setup.edit")}</span>
    </button>
  );
}

export function OptionGroup({ label, help, children }: { label: ReactNode; help?: ReactNode; children: ReactNode }) {
  return (
    <div className="mt-5 first:mt-0">
      <p className="mb-2 text-sm font-bold uppercase tracking-widest text-muted">{label}</p>
      {children}
      {help && <div className="mt-2 text-sm text-muted">{help}</div>}
    </div>
  );
}
