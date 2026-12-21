import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Navigate, useLocation, useNavigate, useParams } from "react-router";
import { MAX_SELECTED_PACKS, MAX_SPICE } from "../constants";
import { useSettingsStore } from "../settings-store";
import { GameTheme } from "../../art/game-theme";
import { PeekingGoat } from "../../art/goat";
import { useContentStore } from "../../content/content-store";
import { filterPickerPacks } from "../../content/pack-filter";
import { ALL_FOLDERS, folderChips, inFolder, isSelectionFull, pickerRows, surpriseSelection, toggleSelection, type PickerFolder } from "../../content/picker-selection";
import { defaultPacks } from "../../content/resolve-packs";
import type { Pack } from "../../content/schema";
import { usePlayLogStore } from "../../engine/play-log-store";
import { Button, Chip, Screen } from "../../engine/ui";
import { findGame } from "../../games/registry";
import { groupLabel, sectionLabel, spiceKey } from "../../i18n/labels";
import { useT } from "../../i18n/use-t";

interface PackRowProps {
  pack: Pack;
  checked: boolean;
  locked: boolean;
  starred: boolean;
  onToggle: () => void;
  onStar: () => void;
}

// A row the player cannot tick (the limit is reached) is dimmed and ignores taps.
function PackRow({ pack, checked, locked, starred, onToggle, onStar }: PackRowProps) {
  const t = useT();
  return (
    <li className={`flex items-stretch rounded-2xl transition ${checked ? "bg-raised ring-2 ring-accent" : "bg-panel"} ${locked ? "opacity-40" : ""}`}>
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        aria-disabled={locked}
        onClick={locked ? undefined : onToggle}
        className="flex min-h-tap min-w-0 flex-1 items-center gap-3 py-3 pl-4 text-left"
      >
        <span
          aria-hidden
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-lg font-black ${checked ? "bg-accent text-accent-ink" : "border-2 border-line"}`}
        >
          {checked ? "✓" : ""}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block break-words font-bold">{pack.title}</span>
          <span className="block text-sm text-muted">
            {t("picker.items", { count: pack.items.length })} · {t(spiceKey(pack.spice))} · {t(`language.short.${pack.language}`)}
            {pack.source === "custom" && ` · ${t("source.custom")}`}
          </span>
        </span>
      </button>
      <button
        type="button"
        aria-pressed={starred}
        aria-label={t(starred ? "picker.unstar" : "picker.star", { title: pack.title })}
        onClick={onStar}
        className={`w-tap shrink-0 rounded-r-2xl text-2xl active:bg-line ${starred ? "text-accent" : "text-muted"}`}
      >
        {starred ? "★" : "☆"}
      </button>
    </li>
  );
}

function ChipRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1">
      {children}
    </div>
  );
}

// Folder and section chips: the second level of the taxonomy stays on this screen, as chips.
function FolderChips({ chips, query, onChange }: { chips: ReturnType<typeof folderChips>; query: string; onChange: (folder: PickerFolder) => void }) {
  const t = useT();
  const { groups, sections, active } = chips;
  if (groups.length === 0) return null;
  const on = (selected: boolean) => !query && selected;
  return (
    <>
      <ChipRow label={t("picker.folders")}>
        <Chip label={t("picker.folder.all")} active={on(active.group === null)} onClick={() => onChange(ALL_FOLDERS)} />
        {groups.map((group) => (
          <Chip key={group} label={groupLabel(t, group)} active={on(active.group === group)} onClick={() => onChange({ group, section: null })} />
        ))}
      </ChipRow>
      {sections.length > 0 && (
        <ChipRow label={t("picker.sections")}>
          <Chip label={t("picker.section.all")} active={on(active.section === null)} onClick={() => onChange({ group: active.group, section: null })} />
          {sections.map((section) => (
            <Chip key={section} label={sectionLabel(t, section)} active={on(active.section === section)} onClick={() => onChange({ group: active.group, section })} />
          ))}
        </ChipRow>
      )}
    </>
  );
}

function SelectionBar({ count, onSurprise, onClear }: { count: number; onSurprise: () => void; onClear: () => void }) {
  const t = useT();
  const full = isSelectionFull(count);
  return (
    <div className="mt-3 flex min-h-11 items-center justify-between gap-2">
      <span aria-live="polite" className={`text-sm font-bold ${full ? "text-accent" : "uppercase tracking-widest text-muted"}`}>
        {full ? t("picker.full", { max: MAX_SELECTED_PACKS }) : t("picker.selected", { count, max: MAX_SELECTED_PACKS })}
      </span>
      <span className="flex shrink-0">
        <button type="button" onClick={onSurprise} className="min-h-11 rounded-full px-3 font-bold text-accent active:bg-raised">
          {t("picker.surprise")}
        </button>
        <button type="button" disabled={count === 0} onClick={onClear} className="min-h-11 rounded-full px-3 font-bold text-accent active:bg-raised disabled:opacity-40">
          {t("picker.clear")}
        </button>
      </span>
    </div>
  );
}

// Pack picker for a game: search, topics, tick up to the pack limit.
export function PackPickerScreen() {
  const t = useT();
  const navigate = useNavigate();
  const location = useLocation();
  const game = findGame(useParams().gameId);
  const allPacks = useContentStore((state) => state.packs);
  const language = useSettingsStore((state) => state.language);
  const maxSpice = useSettingsStore((state) => state.maxSpice);
  const updateSettings = useSettingsStore((state) => state.update);
  const { log, favorites, toggleFavorite } = usePlayLogStore();
  const packIds = game?.packs.usePackIds() ?? null;
  const [query, setQuery] = useState("");
  const [folderChoice, setFolderChoice] = useState<PickerFolder>(ALL_FOLDERS);
  const [allLanguages, setAllLanguages] = useState(() => (packIds ?? []).some((id) => allPacks.find((p) => p.id === id)?.language !== language));

  const scope = useMemo(() => (game ? { gameId: game.id, kinds: game.acceptsKinds, language, maxSpice } : null), [game, language, maxSpice]);
  const defaultIds = useMemo(() => (scope ? defaultPacks(allPacks, scope).map((p) => p.id) : []), [allPacks, scope]);
  const visible = useMemo(() => (scope ? filterPickerPacks(allPacks, { ...scope, allLanguages }) : []), [allPacks, scope, allLanguages]);
  const selected = new Set(packIds ?? defaultIds);
  const createdPackId = (location.state as { createdPackId?: string } | null)?.createdPackId;

  // Back from "+ New pack": select the new pack (dropping the oldest choice if the limit is reached), then return to the picker entry underneath.
  useEffect(() => {
    if (!game || !createdPackId) return;
    const created = allPacks.find((p) => p.id === createdPackId);
    if (created) {
      if (created.spice > maxSpice) updateSettings({ maxSpice: created.spice });
      const others = (packIds ?? defaultIds).filter((id) => id !== created.id);
      game.packs.setPackIds([...others, created.id].slice(-MAX_SELECTED_PACKS));
    }
    void navigate(-1);
  }, [createdPackId]);

  if (!game || !scope) return <Navigate to="/" replace />;

  const chips = folderChips(visible, folderChoice, { group: (id) => groupLabel(t, id), section: (id) => sectionLabel(t, id) });
  const folder = chips.active;
  const rows = pickerRows(visible, { filter: "all", query, recentIds: log.packs[game.id] ?? [], favoriteIds: favorites, folder });
  const inView = visible.filter((pack) => inFolder(pack, folder));
  const count = visible.filter((p) => selected.has(p.id)).length;
  const done = () => void navigate(-1);
  const full = isSelectionFull(count);
  const surprise = () => {
    if (inView.length > 0) game.packs.setPackIds(surpriseSelection(inView));
  };

  return (
    <GameTheme game={game}>
    <Screen
      title={t("picker.title")}
      onBack={done}
      footer={
        <Button disabled={count === 0} onClick={done}>
          {t("picker.use", { count })}
        </Button>
      }
    >
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={t("picker.search")}
        aria-label={t("picker.search")}
        autoComplete="off"
        enterKeyHint="search"
        className="min-h-tap w-full rounded-2xl border-2 border-line bg-ink px-4 font-bold outline-none focus:border-accent"
      />
      <FolderChips chips={chips} query={query} onChange={setFolderChoice} />
      <SelectionBar count={count} onSurprise={surprise} onClear={() => game.packs.setPackIds([])} />
      <ul className="mt-1 flex flex-col gap-2">
        {rows.map((pack) => (
          <PackRow
            key={pack.id}
            pack={pack}
            checked={selected.has(pack.id)}
            locked={full && !selected.has(pack.id)}
            starred={favorites.includes(pack.id)}
            onToggle={() => game.packs.setPackIds(toggleSelection(packIds, defaultIds, pack.id))}
            onStar={() => toggleFavorite(pack.id)}
          />
        ))}
      </ul>
      {rows.length === 0 && (
        <div className="mt-6">
          <PeekingGoat mood="sleepy">
            <p className="text-muted">{t("picker.empty")}</p>
          </PeekingGoat>
        </div>
      )}
      <button
        type="button"
        onClick={() =>
          void navigate(`/packs/new?kind=${game.acceptsKinds[0]}&game=${game.id}&returnTo=${encodeURIComponent(location.pathname)}`)
        }
        className="mt-3 min-h-tap w-full rounded-2xl border-2 border-dashed border-line px-4 font-bold text-muted active:bg-raised"
      >
        {t("picker.newPack")}
      </button>
      <div className="mt-4 flex flex-wrap gap-2">
        <Chip label={t("picker.allLanguages")} active={allLanguages} onClick={() => setAllLanguages(!allLanguages)} />
        <Chip
          label={t("picker.spice", { level: t(spiceKey(maxSpice)) })}
          active={maxSpice > 0}
          onClick={() => updateSettings({ maxSpice: (maxSpice + 1) % (MAX_SPICE + 1) })}
        />
      </div>
    </Screen>
    </GameTheme>
  );
}
