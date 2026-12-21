import { useRef } from "react";
import type { Player } from "../../engine/players";
import { useT } from "../../i18n/use-t";
import { questionFor, toggleSign, type CircaRound } from "./logic";

// The iPhone number pad has neither a minus nor a Done key, so both sit next to the field.
const KEY_CLASS = "h-14 w-12 shrink-0 rounded-2xl bg-raised text-xl font-black active:bg-line";

interface CircaSecretProps {
  player: Player;
  round: CircaRound;
  answer: string;
  onAnswer: (text: string) => void;
}

export function CircaSecret({ player, round, answer, onAnswer }: CircaSecretProps) {
  const t = useT();
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <p className="text-sm font-bold uppercase tracking-widest text-muted">{t("circa.secret.question")}</p>
      <p className="text-3xl font-black leading-tight">{questionFor(round, player.id)}</p>
      <div className="mt-2 flex w-full flex-col gap-2 text-left">
        <span className="text-sm font-bold text-muted">{t("circa.secret.answerLabel")}</span>
        <span className="flex gap-2">
          <button
            type="button"
            aria-label={t("circa.secret.sign")}
            onClick={() => onAnswer(toggleSign(answer))}
            className={KEY_CLASS}
          >
            ±
          </button>
          <input
            ref={input}
            value={answer}
            aria-label={t("circa.secret.answerLabel")}
            inputMode="decimal"
            maxLength={20}
            placeholder={t("circa.secret.answerPlaceholder")}
            enterKeyHint="done"
            autoComplete="off"
            onChange={(e) => onAnswer(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            className="min-h-tap w-full min-w-0 flex-1 rounded-2xl border-2 border-line bg-ink px-4 text-lg font-bold outline-none focus:border-accent"
          />
          <button type="button" aria-label={t("setup.done")} onClick={() => input.current?.blur()} className={KEY_CLASS}>
            ✓
          </button>
        </span>
      </div>
    </div>
  );
}
