import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { DEFAULT_MAX_SPICE } from "../app/constants";
import { useSettingsStore } from "../app/settings-store";
import { useContentStore } from "../content/content-store";
import type { Pack, PackKind } from "../content/schema";
import { useT } from "../i18n/use-t";
import type { Language } from "../i18n/languages";
import { spiceKey } from "../i18n/labels";
import { Notice } from "./ui";

interface ContentPickerProps {
  gameId: string;
  kinds: readonly PackKind[];
  selectedIds: string[] | null;
  onChange: (ids: string[]) => void;
}

interface PackFilters {
  gameId: string;
  kinds: readonly PackKind[];
  language: Language;
  allLanguages: boolean;
  showSpicy: boolean;
}

function filterPacks(packs: Pack[], filters: PackFilters): Pack[] {
  return packs.filter(
    (pack) =>
      filters.kinds.includes(pack.kind) &&
      pack.games.includes(filters.gameId) &&
      (filters.allLanguages || pack.language === filters.language) &&
      (filters.showSpicy || pack.spice <= DEFAULT_MAX_SPICE),
  );
}

const KIND_ICONS: Record<PackKind, string> = { words: "🔤", "question-pairs": "❓", prompts: "💬" };

function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`press min-h-10 rounded-full px-4 text-sm font-bold ${active ? "bg-info text-ink" : "bg-panel text-muted active:bg-raised"}`}
    >
      {label}
    </button>
  );
}

interface PackTileProps {
  pack: Pack;
  checked: boolean;
  showLanguage: boolean;
  onToggle: () => void;
}

function PackTile({ pack, checked, showLanguage, onToggle }: PackTileProps) {
  const t = useT();
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={`${pack.title}, ${t("picker.items", { count: pack.items.length })}, ${t(spiceKey(pack.spice))}`}
      onClick={onToggle}
      className={`press relative flex min-h-[6.75rem] flex-col justify-between rounded-2xl p-3 text-left ${
        checked ? "bg-raised ring-2 ring-accent" : "bg-panel opacity-70 active:bg-raised"
      }`}
    >
      <span
        aria-hidden
        className={`absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full text-sm font-black transition ${
          checked ? "scale-100 bg-accent text-accent-ink" : "scale-90 border-2 border-line"
        }`}
      >
        {checked ? "✓" : ""}
      </span>
      <span aria-hidden className="text-3xl">
        {pack.icon ?? KIND_ICONS[pack.kind]}
      </span>
      <span className="mt-2 block">
        <span className="line-clamp-2 block font-black leading-tight">{pack.title}</span>
        <span className="mt-1 flex items-center gap-1 text-xs font-semibold text-muted">
          {t("picker.items", { count: pack.items.length })}
          {pack.spice > 0 && <span aria-hidden>{"🌶️".repeat(pack.spice)}</span>}
          {pack.source === "custom" && <span>· {t("source.custom")}</span>}
          {showLanguage && (
            <span className="ml-auto rounded bg-ink px-1.5 py-0.5 text-[10px] font-bold">{t(`language.short.${pack.language}`)}</span>
          )}
        </span>
      </span>
    </button>
  );
}

export function ContentPicker({ gameId, kinds, selectedIds, onChange }: ContentPickerProps) {
  const t = useT();
  const packs = useContentStore((state) => state.packs);
  const language = useSettingsStore((state) => state.language);
  const [allLanguages, setAllLanguages] = useState(false);
  const [showSpicy, setShowSpicy] = useState(false);
  const visible = useMemo(
    () => filterPacks(packs, { gameId, kinds, language, allLanguages, showSpicy }),
    [packs, gameId, kinds, language, allLanguages, showSpicy],
  );

  const location = useLocation();
  const navigate = useNavigate();
  const createdPackId = (location.state as { createdPackId?: string } | null)?.createdPackId;

  // Coming back from the pack editor: reveal and select the pack that was just created.
  useEffect(() => {
    if (!createdPackId) return;
    const created = packs.find((p) => p.id === createdPackId);
    if (created && kinds.includes(created.kind) && created.games.includes(gameId)) {
      if (created.language !== language) setAllLanguages(true);
      if (created.spice > DEFAULT_MAX_SPICE) setShowSpicy(true);
      onChange([...new Set([...(selectedIds ?? visible.map((p) => p.id)), created.id])]);
    }
    navigate(location.pathname + location.search, { replace: true, state: null });
  }, [createdPackId]);

  useEffect(() => {
    if (createdPackId) return;
    const visibleIds = new Set(visible.map((p) => p.id));
    if (selectedIds === null) onChange([...visibleIds]);
    else if (selectedIds.some((id) => !visibleIds.has(id))) onChange(selectedIds.filter((id) => visibleIds.has(id)));
  }, [visible, selectedIds, onChange, createdPackId]);

  const selected = new Set(selectedIds ?? []);
  const toggle = (id: string) => onChange(selected.has(id) ? [...selected].filter((x) => x !== id) : [...selected, id]);
  const allSelected = visible.length > 0 && visible.every((pack) => selected.has(pack.id));

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <FilterChip label={t("picker.allLanguages")} active={allLanguages} onClick={() => setAllLanguages(!allLanguages)} />
        <FilterChip label={t("picker.showSpicy")} active={showSpicy} onClick={() => setShowSpicy(!showSpicy)} />
      </div>
      {visible.length > 0 && (
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-muted" aria-live="polite">
            {t("picker.selectedOf", { count: selected.size, total: visible.length })}
          </p>
          <button
            type="button"
            onClick={() => onChange(allSelected ? [] : visible.map((pack) => pack.id))}
            className="press min-h-10 rounded-full bg-panel px-4 text-sm font-bold text-accent active:bg-raised"
          >
            {allSelected ? t("picker.none") : t("picker.all")}
          </button>
        </div>
      )}
      {visible.length === 0 && <Notice>{t("picker.empty")}</Notice>}
      <div className="grid grid-cols-2 gap-2">
        {visible.map((pack) => (
          <PackTile key={pack.id} pack={pack} checked={selected.has(pack.id)} showLanguage={allLanguages} onToggle={() => toggle(pack.id)} />
        ))}
        <button
          type="button"
          onClick={() =>
            navigate(`/packs/new?kind=${kinds[0]}&game=${gameId}&returnTo=${encodeURIComponent(location.pathname)}`)
          }
          className="press flex min-h-[6.75rem] flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-line p-3 font-bold text-muted active:bg-raised"
        >
          <span aria-hidden className="text-3xl">
            ＋
          </span>
          {t("picker.newPackTile")}
        </button>
      </div>
    </div>
  );
}
