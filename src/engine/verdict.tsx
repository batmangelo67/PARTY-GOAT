import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../art/three-stage";
import { useT } from "../i18n/use-t";
import { PlayerAvatar } from "./player-avatar";
import type { Player } from "./players";
import { playCue } from "./sound";
import { Screen } from "./ui";

const DRUMROLL_MS = 1900;

// A held breath between the vote and the truth. Skipped when animations are off.
export function Verdict({ player, onDone }: { player: Player | undefined; onDone: () => void }) {
  const t = useT();
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const still = prefersReducedMotion();
    if (!still) playCue("drumroll");
    const timer = window.setTimeout(() => done.current(), still ? 0 : DRUMROLL_MS);
    return () => window.clearTimeout(timer);
  }, []);

  if (!player) return null;
  return (
    <Screen>
      <div className="flex h-full flex-col items-center justify-center gap-5 pb-20 text-center" aria-live="polite">
        <PlayerAvatar player={player} size={128} className="suspense" />
        <p className="text-balance break-words text-5xl font-black tracking-tight">{t("round.verdict", { name: player.name })}</p>
      </div>
    </Screen>
  );
}
