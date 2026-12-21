import { useRef } from "react";
import { planFuseRange, plannedPaceSeconds, type RoundSample } from "./fuse-plan";
import { rollFuseMs, type Category } from "./logic";

interface PlannedRound {
  itemId: string;
  durationMs: number;
  plannedPaceSeconds: number;
}

// Remembers, for this play session, how fast the group passes and how worn out each category is.
export function useFusePlanner() {
  const answersUsed = useRef(new Map<string, number>());
  const rounds = useRef<RoundSample[]>([]);
  const current = useRef<PlannedRound | null>(null);

  const planFuseMs = (playerCount: number, category: Category): number => {
    const range = planFuseRange({
      playerCount,
      category,
      answersUsed: answersUsed.current.get(category.itemId) ?? 0,
      recentRounds: rounds.current,
    });
    const durationMs = rollFuseMs(range);
    current.current = { itemId: category.itemId, durationMs, plannedPaceSeconds: plannedPaceSeconds(category) };
    return durationMs;
  };

  const recordExplosion = (passes: number) => {
    const round = current.current;
    if (!round) return;
    rounds.current = [...rounds.current, { passes, seconds: round.durationMs / 1000, plannedPaceSeconds: round.plannedPaceSeconds }];
    answersUsed.current.set(round.itemId, (answersUsed.current.get(round.itemId) ?? 0) + passes);
    current.current = null;
  };

  return { planFuseMs, recordExplosion };
}
