import { DIFFICULTIES, type PackOf, type WordItem } from "../../content/schema";
import { pick } from "../../engine/random";
import { assignHiddenRoles } from "../../engine/roles";

export const CLUE_MODES = ["none", "category", "hint", "both"] as const;
export type ClueMode = (typeof CLUE_MODES)[number];

export const DIFFICULTY_FILTERS = ["all", ...DIFFICULTIES] as const;
export type DifficultyFilter = (typeof DIFFICULTY_FILTERS)[number];

// Words without a difficulty (custom packs) always stay in. If nothing matches, the whole selection is used.
export function filterByDifficulty(packs: readonly PackOf<"words">[], filter: DifficultyFilter): PackOf<"words">[] {
  if (filter === "all") return [...packs];
  const filtered = packs
    .map((pack) => ({ ...pack, items: pack.items.filter((item) => !item.difficulty || item.difficulty === filter) }))
    .filter((pack) => pack.items.length > 0);
  return filtered.length > 0 ? filtered : [...packs];
}

export function countWords(packs: readonly PackOf<"words">[]): number {
  return packs.reduce((total, pack) => total + pack.items.length, 0);
}

export interface ImpostorClues {
  category?: string;
  hint?: string;
}

// A mode that needs a missing hint falls back to the category so the impostor never sees an empty clue.
export function resolveClues(mode: ClueMode, category: string, hint: string | undefined): ImpostorClues {
  switch (mode) {
    case "none":
      return {};
    case "category":
      return { category };
    case "hint":
      return hint ? { hint } : { category };
    case "both":
      return hint ? { category, hint } : { category };
  }
}

export function countHints(packs: readonly PackOf<"words">[]): { withHint: number; total: number } {
  const items = packs.flatMap((pack) => pack.items);
  return { withHint: items.filter((item) => item.hint).length, total: items.length };
}

export interface ImpostorRound {
  word: string;
  clues: ImpostorClues;
  impostorIds: Set<string>;
  starterId: string;
}

export function buildImpostorRound(
  item: WordItem,
  category: string,
  mode: ClueMode,
  playerIds: readonly string[],
  impostorCount: number,
): ImpostorRound {
  return {
    word: item.word,
    clues: resolveClues(mode, category, item.hint),
    impostorIds: assignHiddenRoles(playerIds, impostorCount),
    starterId: pick(playerIds),
  };
}
