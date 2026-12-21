import { useT } from "../../i18n/use-t";
import type { CardOutcome, TurnTally } from "./turn-play";

const MARKS: Record<CardOutcome, { sign: string; className: string }> = {
  correct: { sign: "✓", className: "text-accent" },
  skipped: { sign: "–", className: "text-muted" },
  banned: { sign: "✕", className: "text-danger" },
};

// The words of the turn that just ended, so the table can argue about them.
export function TurnRecap({ cards }: { cards: TurnTally["cards"] }) {
  const t = useT();
  if (cards.length === 0) return null;
  return (
    <ul aria-label={t("forbidden.turn.recap")} className="flex flex-wrap justify-center gap-2">
      {cards.map(({ word, outcome }, index) => (
        <li key={`${index}-${word}`} className="rounded-full bg-panel px-3 py-1.5 font-bold">
          <span className={`mr-1.5 font-black ${MARKS[outcome].className}`}>{MARKS[outcome].sign}</span>
          {word}
        </li>
      ))}
    </ul>
  );
}
