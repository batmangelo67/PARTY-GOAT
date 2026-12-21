import { create } from "zustand";
import { readValue, writeValue } from "../storage/kv";
import { runStorageTask } from "../storage/status-store";

const KV_INSTALL_HINT = "install-hint-dismissed";

interface InstallHintState {
  dismissed: boolean;
  dismiss: () => void;
}

export const useInstallHintStore = create<InstallHintState>((set) => ({
  dismissed: false,
  dismiss: () => {
    set({ dismissed: true });
    void runStorageTask("Saving the install hint", () => writeValue(KV_INSTALL_HINT, true));
  },
}));

export async function hydrateInstallHint(): Promise<void> {
  const stored = await runStorageTask("Loading the install hint", () => readValue(KV_INSTALL_HINT));
  if (stored === true) useInstallHintStore.setState({ dismissed: true });
}

type IosNavigator = Navigator & { standalone?: boolean };

// `standalone` only exists on iOS: false means the app runs in a Safari tab instead of from the Home Screen.
export function runsInIosBrowser(browser: IosNavigator = navigator): boolean {
  return browser.standalone === false;
}
