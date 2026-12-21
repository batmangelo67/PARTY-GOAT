import type { ReactNode } from "react";
import type { MessageKey } from "../i18n/en";
import { useT } from "../i18n/use-t";
import { SwipeCard } from "./swipe-card";
import { Button, Notice, Screen } from "./ui";
import type { useCardDeck } from "./use-card-deck";

interface PromptCardScreenProps {
  deck: ReturnType<typeof useCardDeck>;
  labels: { card: MessageKey; next: MessageKey; back: MessageKey; end: MessageKey };
  onEnd: () => void;
  // Words every card continues from, e.g. "10/10 but...".
  lead?: string;
  // Shown under the card, e.g. who got picked. Without it the card takes the space.
  children?: ReactNode;
}

// One prompt card at a time, shared by the read-out-loud games: swipe or use the buttons.
export function PromptCardScreen({ deck, labels, onEnd, lead, children }: PromptCardScreenProps) {
  const t = useT();
  const { card, index, drawing, failure, forward, back } = deck;
  return (
    <Screen
      title={card ? t(labels.card, { number: index + 1 }) : undefined}
      footer={
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-[1fr_2fr] gap-2">
            <Button variant="secondary" disabled={index === 0} onClick={back}>
              {t(labels.back)}
            </Button>
            <Button disabled={drawing} onClick={() => void forward()}>
              {t(labels.next)}
            </Button>
          </div>
          <Button variant="ghost" onClick={onEnd}>
            {t(labels.end)}
          </Button>
        </div>
      }
    >
      <div className={children ? "" : "flex min-h-full flex-col justify-center pb-4"}>
        {failure && <Notice tone="error">❌ {failure}</Notice>}
        {card ? (
          <SwipeCard key={card.id} canBack={index > 0} disabled={drawing} onNext={forward} onBack={back} className={`mt-2 ${children ? "" : "min-h-[46dvh]"}`}>
            <p className="text-sm font-bold uppercase tracking-widest text-game">{card.packTitle}</p>
            {lead && <p className="mt-4 text-3xl font-black leading-tight text-accent">{lead}</p>}
            <p className={`${lead ? "mt-1" : "mt-4"} text-balance break-words text-3xl font-black leading-tight`}>{card.text}</p>
          </SwipeCard>
        ) : (
          !failure && <p className="py-20 text-center text-muted">{t("common.loading")}</p>
        )}
        {card && index === 0 && !children && <p className="mt-6 text-center text-sm text-muted">{t("cards.swipeHint")}</p>}
        {card && children}
      </div>
    </Screen>
  );
}
