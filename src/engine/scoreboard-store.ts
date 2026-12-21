import { create } from "zustand";
import { readValue, writeValue } from "../storage/kv";
import { runStorageTask } from "../storage/status-store";
import { addScores, readNightScores, type Scores } from "./night-scores";

const KV_SCORES = "scores";

interface ScoreboardState {
  scores: Scores;
  addPoints: (points: Scores) => void;
  resetScores: () => void;
}

function persist(scores: Scores): void {
  void runStorageTask("Saving scores", () => writeValue(KV_SCORES, { scores, updatedAt: Date.now() }));
}

// The night's running total across games. Saved, because iOS often closes a backgrounded app mid-party.
export const useScoreboardStore = create<ScoreboardState>((set, get) => ({
  scores: {},
  addPoints: (points) => {
    if (Object.keys(points).length === 0) return;
    const scores = addScores(get().scores, points);
    set({ scores });
    persist(scores);
  },
  resetScores: () => {
    set({ scores: {} });
    persist({});
  },
}));

export async function hydrateScoreboard(): Promise<void> {
  const stored = await runStorageTask("Loading scores", () => readValue(KV_SCORES));
  useScoreboardStore.setState({ scores: readNightScores(stored, Date.now()) });
}
