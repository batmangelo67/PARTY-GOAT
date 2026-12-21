import { useState } from "react";
import { GameBadge } from "../art/game-badge";
import { useT } from "../i18n/use-t";
import { useGameIdentity } from "./in-game-context";
import { Sheet } from "./sheet";
import { Button } from "./ui";

function RulesSheet({ onClose }: { onClose: () => void }) {
  const t = useT();
  const game = useGameIdentity();
  if (!game) return null;
  return (
    <Sheet
      onClose={onClose}
      title={
        <span className="flex items-center gap-3">
          <GameBadge game={game} size={44} />
          {t(game.nameKey)}
        </span>
      }
    >
      <p className="text-muted">{t(game.descriptionKey)}</p>
      <ol className="mt-4 flex flex-col gap-4">
        {game.ruleKeys.map((key, index) => (
          <li key={key} className="flex gap-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-game font-black text-ink">{index + 1}</span>
            <span className="pt-0.5 text-lg font-semibold leading-snug">{t(key)}</span>
          </li>
        ))}
      </ol>
    </Sheet>
  );
}

// The current game's rules, from its setup screen or the pause menu.
export function HowToPlayButton({ variant }: { variant: "link" | "button" }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <>
      {variant === "button" ? (
        <Button variant="ghost" onClick={() => setOpen(true)}>
          {t("game.howToPlay")}
        </Button>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className="min-h-11 rounded-full bg-game/15 px-4 text-sm font-bold text-game active:bg-game/25">
          {t("game.howToPlay")}
        </button>
      )}
      {open && <RulesSheet onClose={() => setOpen(false)} />}
    </>
  );
}
