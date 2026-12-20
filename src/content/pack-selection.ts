import { MAX_SELECTED_PACKS } from "../app/constants";

export function isSelectionFull(selected: readonly string[], max = MAX_SELECTED_PACKS): boolean {
  return selected.length >= max;
}

export function togglePack(selected: readonly string[], id: string, max = MAX_SELECTED_PACKS): string[] {
  if (selected.includes(id)) return selected.filter((x) => x !== id);
  if (isSelectionFull(selected, max)) return [...selected];
  return [...selected, id];
}

/** Adds a pack, dropping the oldest choice when the selection is already full. */
export function addPackEvictingOldest(selected: readonly string[], id: string, max = MAX_SELECTED_PACKS): string[] {
  if (selected.includes(id)) return [...selected];
  return [...selected, id].slice(-max);
}

/** First visit picks the default packs; later visits drop hidden packs and trim to the cap. If every chosen pack is gone (renamed or deleted), start again from the defaults. */
export function normalizeSelection(
  selected: readonly string[] | null,
  visibleIds: readonly string[],
  defaultIds: readonly string[] = visibleIds,
  max = MAX_SELECTED_PACKS,
): string[] {
  if (selected === null) return defaultIds.slice(0, max);
  const visible = new Set(visibleIds);
  const kept = selected.filter((id) => visible.has(id)).slice(0, max);
  return kept.length === 0 && selected.length > 0 ? defaultIds.slice(0, max) : kept;
}

export function sameSelection(a: readonly string[] | null, b: readonly string[]): boolean {
  return a !== null && a.length === b.length && a.every((id, index) => id === b[index]);
}
