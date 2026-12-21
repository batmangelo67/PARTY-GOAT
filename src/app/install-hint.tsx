import { useT } from "../i18n/use-t";
import { runsInIosBrowser, useInstallHintStore } from "./install-hint-store";

// On an iPhone in a Safari tab: how to get the full-screen, offline app. Gone for good once closed.
export function InstallHint() {
  const t = useT();
  const { dismissed, dismiss } = useInstallHintStore();
  if (dismissed || !runsInIosBrowser()) return null;
  return (
    <aside className="flex items-start gap-3 rounded-2xl border border-line bg-panel py-2 pl-4 pr-1">
      <p className="flex-1 py-2 text-sm text-muted">
        <strong className="block text-base text-text">{t("install.title")}</strong>
        {t("install.help")}
      </p>
      <button type="button" aria-label={t("install.dismiss")} onClick={dismiss} className="h-11 w-11 shrink-0 rounded-full text-xl text-muted active:bg-raised">
        ×
      </button>
    </aside>
  );
}
