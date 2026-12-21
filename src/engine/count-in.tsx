import { useEffect, useState } from "react";
import { useT } from "../i18n/use-t";
import { playCue, unlockAudio } from "./sound";
import { Button } from "./ui";

const COUNT_FROM = 3;
const BEAT_MS = 750;
const GO_MS = 1100;

interface CountInProps {
  // The shout at the end, e.g. "Point!"
  goLabel: string;
}

// A button that counts the table in, 3-2-1, so everyone points or speaks at the same moment.
export function CountIn({ goLabel }: CountInProps) {
  const t = useT();
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    if (count === null) return;
    playCue(count > 0 ? "tick" : "go");
    const timer = window.setTimeout(() => setCount(count > 0 ? count - 1 : null), count > 0 ? BEAT_MS : GO_MS);
    return () => window.clearTimeout(timer);
  }, [count]);

  const start = () => {
    unlockAudio();
    setCount(COUNT_FROM);
  };

  return (
    <>
      <Button variant="secondary" onClick={start}>
        {t("cards.countIn")}
      </Button>
      {count !== null && (
        <div role="alert" className={`fixed inset-0 z-30 grid place-items-center ${count > 0 ? "bg-ink/95" : "bg-accent"}`}>
          <span
            key={count}
            className={`pop-in px-6 text-center font-black leading-none tracking-tighter ${count > 0 ? "text-[11rem] tabular-nums text-game" : "text-7xl text-accent-ink"}`}
          >
            {count > 0 ? count : goLabel}
          </span>
        </div>
      )}
    </>
  );
}
