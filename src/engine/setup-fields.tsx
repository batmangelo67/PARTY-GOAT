import { useEffect, useRef } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { DISCUSSION_MINUTES_OPTIONS, MIN_PLAYERS, QUICK_START_PARAM } from "../app/constants";
import { DIFFICULTY_FILTERS, type DifficultyFilter } from "../content/difficulty";
import type { Translate } from "../i18n/use-t";
import { useT } from "../i18n/use-t";
import type { DiscussionMinutes } from "./discussion-minutes";
import { quickStartAction, startSession, type SessionOrigin } from "./game-session";
import { usePlayLogStore } from "./play-log-store";
import type { Player } from "./players";
import { problemTarget, SETUP_PLAYERS_ID, type ProblemTarget } from "./setup-targets";
import { unlockAudio } from "./sound";
import { Button, Segmented } from "./ui";

export function DiscussionTimerField({ value, onChange }: { value: DiscussionMinutes; onChange: (v: DiscussionMinutes) => void }) {
  const t = useT();
  const options = DISCUSSION_MINUTES_OPTIONS.map((n) => ({ value: n, label: n === 0 ? t("common.off") : t("common.minutes", { n }) }));
  return <Segmented ariaLabel={t("setup.timer")} options={options} value={value} onChange={onChange} />;
}

export function DifficultyField({ value, onChange }: { value: DifficultyFilter; onChange: (v: DifficultyFilter) => void }) {
  const t = useT();
  const options = DIFFICULTY_FILTERS.map((level) => ({ value: level, label: t(`difficulty.${level}`) }));
  return <Segmented ariaLabel={t("setup.difficulty")} options={options} value={value} onChange={onChange} />;
}

// Only speaks up when packs are chosen but none of their items is at the chosen level.
export function difficultyProblem(t: Translate, packCount: number, matchingItems: number): string | null {
  return packCount > 0 && matchingItems === 0 ? t("setup.noItemsAtDifficulty") : null;
}

export function playersProblem(t: Translate, players: readonly Player[]): string | null {
  return players.length < MIN_PLAYERS ? t("players.needMore", { min: MIN_PLAYERS }) : null;
}

export function packsProblem(t: Translate, packCount: number): string | null {
  return packCount > 0 ? null : t("setup.needPacks");
}

export function basicSetupProblems(t: Translate, players: readonly Player[], packCount: number): string[] {
  return [playersProblem(t, players), packsProblem(t, packCount)].filter((problem) => problem !== null);
}

const NUDGE_MS = 500;

// Scrolls to the players list, opens it if folded, shakes it and puts the cursor in the new-name field.
// The focus happens inside the tap itself: iOS only opens the keyboard for focus that comes from a tap.
function revealPlayers(): void {
  const section = document.getElementById(SETUP_PLAYERS_ID);
  if (!section) return;
  section.querySelector<HTMLButtonElement>("[data-players-summary]")?.click();
  section.querySelector<HTMLInputElement>("input[data-new-player]")?.focus({ preventScroll: true });
  section.scrollIntoView({ behavior: "smooth", block: "start" });
  section.classList.remove("nudge");
  void section.offsetWidth;
  section.classList.add("nudge");
  window.setTimeout(() => section.classList.remove("nudge"), NUDGE_MS);
}

const FIX_LABELS = { players: "setup.fix.players", packs: "setup.fix.packs" } as const satisfies Record<ProblemTarget, string>;

interface StartFooterProps {
  problems: string[];
  packIds: readonly string[];
  onBeforeStart?: () => void;
}

// Starts the game. With ?go=1 (the home "play again" card) it starts straight away when nothing
// is missing, so a repeat game is one tap from home.
export function StartFooter({ problems, packIds, onBeforeStart }: StartFooterProps) {
  const t = useT();
  const navigate = useNavigate();
  const gameId = useParams().gameId ?? "";
  const [params, setParams] = useSearchParams();
  const logPlay = usePlayLogStore((state) => state.logPlay);
  const quickStarted = useRef(false);

  const start = (origin: SessionOrigin) => {
    unlockAudio();
    onBeforeStart?.();
    logPlay(gameId, packIds);
    startSession(gameId, origin);
    void navigate(`/play/${gameId}`, { replace: origin === "home" });
  };

  useEffect(() => {
    const action = quickStartAction(params.get(QUICK_START_PARAM) === "1", quickStarted.current, problems);
    if (action === "none") return;
    quickStarted.current = true;
    if (action === "start") start("home");
    else setParams({}, { replace: true });
  });

  // Instead of a dead grey button, a blocked start offers to take the group to the fix.
  const target = problems[0] ? problemTarget(t, problems[0]) : null;
  const fix = () => {
    if (target === "packs") void navigate(`/play/${gameId}/packs`);
    else revealPlayers();
  };

  return (
    <div className="flex flex-col gap-2">
      {problems[0] && <p className="text-center text-sm font-semibold text-danger">{problems[0]}</p>}
      {target ? (
        <Button variant="secondary" onClick={fix}>
          {t(FIX_LABELS[target])}
        </Button>
      ) : (
        <Button disabled={problems.length > 0} onClick={() => start("setup")}>
          {t("setup.start")}
        </Button>
      )}
    </div>
  );
}
