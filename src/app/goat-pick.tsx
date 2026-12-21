import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { GameBadge } from "../art/game-badge";
import { prefersReducedMotion } from "../art/three-stage";
import { usePlayersStore } from "../engine/players-store";
import { Sheet } from "../engine/sheet";
import { playCue, unlockAudio } from "../engine/sound";
import { Button } from "../engine/ui";
import { GAMES } from "../games/registry";
import type { GameDefinition } from "../games/types";
import { useT } from "../i18n/use-t";
import { playableGames, spinDelays, spinSequence } from "./game-spin";

interface Spin {
  sequence: GameDefinition[];
  step: number;
}

function newSpin(playerCount: number, previous?: GameDefinition): Spin {
  const sequence = spinSequence(playableGames(GAMES, playerCount), previous);
  return { sequence, step: prefersReducedMotion() ? sequence.length - 1 : 0 };
}

function GoatPickSheet({ onClose }: { onClose: () => void }) {
  const t = useT();
  const navigate = useNavigate();
  const playerCount = usePlayersStore((state) => state.players.length);
  const [spin, setSpin] = useState(() => newSpin(playerCount));
  const game = spin.sequence[spin.step];
  const done = spin.step === spin.sequence.length - 1;

  useEffect(() => {
    if (done) {
      playCue("win");
      return;
    }
    playCue("tick");
    const timer = window.setTimeout(() => setSpin((current) => ({ ...current, step: current.step + 1 })), spinDelays()[spin.step]);
    return () => window.clearTimeout(timer);
  }, [spin, done]);

  if (!game) return null;
  return (
    <Sheet
      title={t("home.goatPick")}
      onClose={onClose}
      actions={
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" disabled={!done} onClick={() => setSpin(newSpin(playerCount, game))}>
            {t("home.goatPickAgain")}
          </Button>
          <Button disabled={!done} onClick={() => void navigate(`/play/${game.id}/setup`)}>
            {t("home.goatPickPlay")}
          </Button>
        </div>
      }
    >
      <div className="flex min-h-56 flex-col items-center justify-center gap-4 text-center" aria-live={done ? "polite" : "off"}>
        <GameBadge key={done ? "pick" : "spin"} game={game} size={104} className={done ? "pop-in" : ""} />
        <div>
          <p className="text-3xl font-black tracking-tight">{t(game.nameKey)}</p>
          <p className={`mt-1 text-muted ${done ? "" : "invisible"}`}>{t(game.taglineKey)}</p>
        </div>
      </div>
    </Sheet>
  );
}

// For a group that can't decide: the goat spins through the games and lands on one.
export function GoatPickButton() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          unlockAudio();
          setOpen(true);
        }}
        className="-my-2 min-h-11 rounded-full px-3 font-bold text-accent active:bg-raised"
      >
        {t("home.goatPick")}
      </button>
      {open && <GoatPickSheet onClose={close} />}
    </>
  );
}
