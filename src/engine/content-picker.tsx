import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { DEFAULT_MAX_SPICE, MAX_SELECTED_PACKS } from "../app/constants";
import { useSettingsStore } from "../app/settings-store";
import { useContentStore } from "../content/content-store";
import { orderedPacks } from "../content/pack-groups";
import { addPackEvictingOldest, normalizeSelection, sameSelection, togglePack } from "../content/pack-selection";
import type { Pack, PackKind } from "../content/schema";
import type { Language } from "../i18n/languages";
import { useT } from "../i18n/use-t";
import { PackSheet, type PackSheetFilters } from "./pack-sheet";
import { Section } from "./ui";

interface ContentPickerProps {
  gameId: string;
  kinds: readonly PackKind[];
  selectedIds: string[] | null;
  onChange: (ids: string[]) => void;
}

function packsForGame(packs: readonly Pack[], gameId: string, kinds: readonly PackKind[]): Pack[] {
  return packs.filter((pack) => kinds.includes(pack.kind) && pack.games.includes(gameId));
}

function filterPacks(packs: readonly Pack[], language: Language, filters: PackSheetFilters): Pack[] {
  return orderedPacks(packs.filter((pack) => filters.allLanguages || pack.language === language));
}

// Open the language filter wide enough to keep every pack already chosen visible.
function filtersFor(packs: readonly Pack[], language: Language, ids: readonly string[] | null): PackSheetFilters {
  return { allLanguages: packs.some((pack) => ids?.includes(pack.id) && pack.language !== language) };
}

// A first visit starts with the mild packs in the picker's order.
function defaultPackIds(visible: readonly Pack[]): string[] {
  return visible.filter((pack) => pack.spice <= DEFAULT_MAX_SPICE).map((pack) => pack.id);
}

function PackSummary({ chosen, onOpen }: { chosen: readonly Pack[]; onOpen: () => void }) {
  const t = useT();
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex min-h-tap w-full items-center gap-3 rounded-2xl bg-panel px-4 py-3 text-left active:bg-raised"
    >
      <span className="flex min-w-0 flex-1 flex-wrap gap-2">
        {chosen.length === 0 && <span className="font-semibold text-muted">{t("picker.none")}</span>}
        {chosen.map((pack) => (
          <span key={pack.id} className="max-w-full truncate rounded-full bg-raised px-3 py-1 text-sm font-bold">
            {pack.title}
          </span>
        ))}
      </span>
      <span className="shrink-0 font-bold text-accent">{t(chosen.length ? "picker.change" : "picker.choose")}</span>
    </button>
  );
}

export function ContentPicker({ gameId, kinds, selectedIds, onChange }: ContentPickerProps) {
  const t = useT();
  const allPacks = useContentStore((state) => state.packs);
  const language = useSettingsStore((state) => state.language);
  const gamePacks = useMemo(() => packsForGame(allPacks, gameId, kinds), [allPacks, gameId, kinds]);
  const [filters, setFilters] = useState(() => filtersFor(gamePacks, language, selectedIds));
  const [open, setOpen] = useState(false);
  const visible = useMemo(() => filterPacks(gamePacks, language, filters), [gamePacks, language, filters]);

  const location = useLocation();
  const navigate = useNavigate();
  const createdPackId = (location.state as { createdPackId?: string } | null)?.createdPackId;

  // Coming back from the pack editor: reveal and select the pack that was just created.
  useEffect(() => {
    if (!createdPackId) return;
    const created = gamePacks.find((p) => p.id === createdPackId);
    if (created) {
      setFilters((current) => ({ allLanguages: current.allLanguages || created.language !== language }));
      onChange(addPackEvictingOldest(selectedIds ?? [], created.id));
    }
    navigate(location.pathname + location.search, { replace: true, state: null });
  }, [createdPackId]);

  useEffect(() => {
    if (createdPackId || allPacks.length === 0) return;
    const normalized = normalizeSelection(selectedIds, visible.map((p) => p.id), defaultPackIds(visible));
    if (!sameSelection(selectedIds, normalized)) onChange(normalized);
  }, [visible, selectedIds, onChange, createdPackId, allPacks.length]);

  const chosenIds = selectedIds ?? [];
  const chosen = chosenIds.map((id) => gamePacks.find((p) => p.id === id)).filter((p): p is Pack => p !== undefined);
  const openEditor = () =>
    navigate(`/packs/new?kind=${kinds[0]}&game=${gameId}&returnTo=${encodeURIComponent(location.pathname)}`);

  return (
    <Section title={t("picker.title")} aside={t("picker.count", { count: chosen.length, max: MAX_SELECTED_PACKS })}>
      <PackSummary chosen={chosen} onOpen={() => setOpen(true)} />
      {open && (
        <PackSheet
          packs={visible}
          selectedIds={chosenIds}
          filters={filters}
          onFiltersChange={setFilters}
          onToggle={(id) => onChange(togglePack(chosenIds, id))}
          onClear={() => onChange([])}
          onNewPack={openEditor}
          onClose={() => setOpen(false)}
        />
      )}
    </Section>
  );
}
