import { useState, type CSSProperties, type ReactNode } from "react";
import { avatarColor } from "./avatar";
import { useT } from "../i18n/use-t";
import type { Player } from "./players";
import { playCue } from "./sound";
import { usePlayersStore } from "./players-store";
import { BigCard, Button, PlayerAvatar, Screen } from "./ui";

interface PassPhoneProps {
  players: readonly Player[];
  renderSecret: (player: Player, index: number) => ReactNode;
  canHide?: (player: Player) => boolean;
  onDone: () => void;
}

// Pass-the-phone privacy: secrets only render after the named player taps to reveal.
export function PassPhone({ players, renderSecret, canHide, onDone }: PassPhoneProps) {
  const t = useT();
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const seats = usePlayersStore((state) => state.players);
  const player = players[index];
  if (!player) return null;
  const isLast = index === players.length - 1;
  const seat = Math.max(seats.findIndex((p) => p.id === player.id), index);
  const progress = <PassProgress current={index} total={players.length} label={t("pass.progress", { current: index + 1, total: players.length })} />;

  const reveal = () => {
    playCue("reveal");
    setRevealed(true);
  };
  const hide = () => {
    setRevealed(false);
    if (isLast) onDone();
    else setIndex(index + 1);
  };

  if (!revealed) {
    return (
      <Screen footer={<Button onClick={reveal}>{t("pass.reveal", { name: player.name })}</Button>}>
        <div key={player.id} className="screen-enter flex h-full flex-col items-center justify-center gap-3 text-center">
          {progress}
          <p className="mt-6 text-xl text-muted">{t("pass.passTo")}</p>
          <span className="ring-pulse mt-2 rounded-full" style={{ "--ring-color": `${avatarColor(seat)}88` } as CSSProperties}>
            <PlayerAvatar name={player.name} seat={seat} size="lg" />
          </span>
          <p className="mt-2 break-all text-6xl font-black tracking-tight" style={{ color: avatarColor(seat) }}>
            {player.name}
          </p>
          <p className="mt-4 flex items-center gap-2 text-muted">
            <span aria-hidden>🙈</span>
            {t("pass.onlyYou", { name: player.name })}
          </p>
        </div>
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <Button variant="secondary" disabled={canHide ? !canHide(player) : false} onClick={hide}>
          {isLast ? t("pass.hideLast") : t("pass.hide")}
        </Button>
      }
    >
      <div className="flex min-h-full flex-col justify-center gap-4 py-6">
        {progress}
        <BigCard className="card-flip-in">{renderSecret(player, index)}</BigCard>
      </div>
    </Screen>
  );
}

function PassProgress({ current, total, label }: { current: number; total: number; label: string }) {
  return (
    <div role="img" aria-label={label} className="flex items-center justify-center gap-1.5">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-2 rounded-full transition-all duration-300 ${i === current ? "w-6 bg-accent" : i < current ? "w-2 bg-text/60" : "w-2 bg-line"}`}
        />
      ))}
    </div>
  );
}
