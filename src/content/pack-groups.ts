import { PACK_GROUPS, type Pack, type PackGroup, type PackSection } from "./schema";

export interface PackHeading {
  group: PackGroup | "custom";
  section?: PackSection;
  packs: Pack[];
}

const GROUP_ORDER: readonly PackHeading["group"][] = ["custom", ...PACK_GROUPS];

function headingOf(pack: Pack): Omit<PackHeading, "packs"> {
  if (pack.source === "custom") return { group: "custom" };
  return { group: pack.group ?? "other", section: pack.section };
}

function compareHeadings(a: PackHeading, b: PackHeading): number {
  const byGroup = GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group);
  if (byGroup !== 0) return byGroup;
  return (a.section ?? "").localeCompare(b.section ?? "");
}

/** Splits packs into picker folders: your own packs first, then each builtin folder (and section) in a fixed order. */
export function groupPacks(packs: readonly Pack[]): PackHeading[] {
  const headings = new Map<string, PackHeading>();
  for (const pack of packs) {
    const heading = headingOf(pack);
    const key = `${heading.group}/${heading.section ?? ""}`;
    if (!headings.has(key)) headings.set(key, { ...heading, packs: [] });
    headings.get(key)!.packs.push(pack);
  }
  const sorted = [...headings.values()].sort(compareHeadings);
  for (const heading of sorted) heading.packs.sort((a, b) => a.title.localeCompare(b.title));
  return sorted;
}

/** Packs in the order the picker shows them. */
export function orderedPacks(packs: readonly Pack[]): Pack[] {
  return groupPacks(packs).flatMap((heading) => heading.packs);
}
