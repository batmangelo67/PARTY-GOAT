import { MAX_SELECTED_PACKS } from "../app/constants";
import type { Language } from "../i18n/languages";
import { filterPickerPacks } from "./pack-filter";
import type { Pack, PackKind } from "./schema";

export interface PackScope {
  gameId: string;
  kinds: readonly PackKind[];
  language: Language;
  maxSpice: number;
}

const FIRST_GROUP = "general";

function groupOrder(a: string, b: string): number {
  return Number(b === FIRST_GROUP) - Number(a === FIRST_GROUP) || a.localeCompare(b);
}

// One pack from each topic in turn (General first, then by name), so a small mix still covers different topics.
export function spreadByGroup<P extends Pack>(packs: readonly P[], max: number): P[] {
  const queues = new Map<string, P[]>();
  for (const pack of [...packs].sort((a, b) => a.title.localeCompare(b.title))) {
    const group = pack.group ?? "other";
    queues.set(group, [...(queues.get(group) ?? []), pack]);
  }
  const ordered = [...queues.keys()].sort(groupOrder).map((group) => queues.get(group) ?? []);
  const picked: P[] = [];
  while (picked.length < max && ordered.some((queue) => queue.length > 0)) {
    for (const queue of ordered) {
      const next = queue.shift();
      if (next && picked.length < max) picked.push(next);
    }
  }
  return picked;
}

// The packs a game uses by default: up to the pack limit, spread across topics, in the app language
// (any language if there are none).
export function defaultPacks(packs: readonly Pack[], scope: PackScope): Pack[] {
  const local = filterPickerPacks(packs, { ...scope, allLanguages: false });
  const pool = local.length > 0 ? local : filterPickerPacks(packs, { ...scope, allLanguages: true });
  return spreadByGroup(pool, MAX_SELECTED_PACKS);
}

// null means "the default mix"; a list (trimmed to the pack limit, for choices saved before the limit) keeps the group's own choice (any language), minus packs
// that were deleted or are now above the spice limit.
export function resolvePacks(packs: readonly Pack[], scope: PackScope, packIds: readonly string[] | null): Pack[] {
  if (packIds === null) return defaultPacks(packs, scope);
  const chosen = new Set(packIds);
  return filterPickerPacks(packs, { ...scope, allLanguages: true })
    .filter((pack) => chosen.has(pack.id))
    .slice(0, MAX_SELECTED_PACKS);
}

export function isDefaultMix(packIds: readonly string[] | null): boolean {
  return packIds === null;
}
