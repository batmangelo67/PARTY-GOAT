import { MAX_SELECTED_PACKS } from "../app/constants";
import { groupPacks, type PackHeading } from "../content/pack-groups";
import { isSelectionFull } from "../content/pack-selection";
import type { Pack } from "../content/schema";
import { spiceKey } from "../i18n/labels";
import { useT } from "../i18n/use-t";
import { Button, Notice, Toggle } from "./ui";

export interface PackSheetFilters {
  allLanguages: boolean;
}

interface PackSheetProps {
  packs: readonly Pack[];
  selectedIds: readonly string[];
  filters: PackSheetFilters;
  onFiltersChange: (filters: PackSheetFilters) => void;
  onToggle: (id: string) => void;
  onClear: () => void;
  onNewPack: () => void;
  onClose: () => void;
}

function PackRow({ pack, checked, blocked, onToggle }: { pack: Pack; checked: boolean; blocked: boolean; onToggle: () => void }) {
  const t = useT();
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-disabled={blocked}
      onClick={blocked ? undefined : onToggle}
      className={`flex min-h-tap items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${
        checked ? "bg-raised ring-2 ring-accent" : "bg-panel"
      } ${blocked ? "opacity-40" : "active:bg-raised"}`}
    >
      <span
        aria-hidden
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-lg font-black ${
          checked ? "bg-accent text-accent-ink" : "border-2 border-line"
        }`}
      >
        {checked ? "✓" : ""}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-bold">{pack.title}</span>
        <span className="block text-sm text-muted">
          {t("picker.items", { count: pack.items.length })} · {t(spiceKey(pack.spice))}
          {pack.source === "custom" && ` · ${t("source.custom")}`}
        </span>
      </span>
      <span className="rounded-md bg-ink px-2 py-1 text-xs font-bold text-muted">{t(`language.short.${pack.language}`)}</span>
    </button>
  );
}

function HeadingLabel({ heading }: { heading: PackHeading }) {
  const t = useT();
  return (
    <h3 className="mt-3 text-sm font-bold uppercase tracking-widest text-muted">
      {t(`group.${heading.group}`)}
      {heading.section && ` · ${t(`section.${heading.section}`)}`}
    </h3>
  );
}

function SheetHeader({ count, full, onClear }: { count: number; full: boolean; onClear: () => void }) {
  const t = useT();
  return (
    <header className="pt-safe px-safe pb-3">
      <div className="flex min-h-[4.5rem] items-center justify-between gap-3">
        <h2 className="text-2xl font-black tracking-tight">{t("picker.sheetTitle")}</h2>
        {count > 0 && (
          <button type="button" onClick={onClear} className="min-h-11 rounded-full px-4 text-sm font-bold text-muted active:bg-raised">
            {t("picker.clear")}
          </button>
        )}
      </div>
      <p className="text-muted" aria-live="polite">
        {full ? t("picker.full", { max: MAX_SELECTED_PACKS }) : t("picker.hint", { max: MAX_SELECTED_PACKS })}
      </p>
    </header>
  );
}

export function PackSheet(props: PackSheetProps) {
  const t = useT();
  const { packs, selectedIds, filters } = props;
  const selected = new Set(selectedIds);
  const full = isSelectionFull(selectedIds);
  return (
    <div role="dialog" aria-modal="true" aria-label={t("picker.sheetTitle")} className="fixed inset-0 z-40 flex h-[100dvh] flex-col bg-ink">
      <SheetHeader count={selectedIds.length} full={full} onClear={props.onClear} />
      <div className="px-safe flex-1 overflow-y-auto overscroll-contain pb-6 pt-1">
        <div className="flex flex-col gap-2">
          {packs.length === 0 && <Notice>{t("picker.empty")}</Notice>}
          {groupPacks(packs).map((heading) => (
            <div key={`${heading.group}/${heading.section ?? ""}`} className="flex flex-col gap-2">
              <HeadingLabel heading={heading} />
              {heading.packs.map((pack) => (
                <PackRow
                  key={pack.id}
                  pack={pack}
                  checked={selected.has(pack.id)}
                  blocked={full && !selected.has(pack.id)}
                  onToggle={() => props.onToggle(pack.id)}
                />
              ))}
            </div>
          ))}
          <button
            type="button"
            onClick={props.onNewPack}
            className="min-h-tap rounded-2xl border-2 border-dashed border-line px-4 font-bold text-muted active:bg-raised"
          >
            {t("picker.newPack")}
          </button>
        </div>
        <div className="mt-6">
          <Toggle
            label={t("picker.allLanguages")}
            checked={filters.allLanguages}
            onChange={(allLanguages) => props.onFiltersChange({ allLanguages })}
          />
        </div>
      </div>
      <footer className="px-safe pb-safe border-t border-line/60 bg-ink pt-3">
        <Button onClick={props.onClose}>{t("picker.done", { count: selectedIds.length, max: MAX_SELECTED_PACKS })}</Button>
      </footer>
    </div>
  );
}
