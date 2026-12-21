import { logError } from "../engine/logger";

// Asks the browser not to clear saved players, packs and scores when space runs low. It may say no; nothing breaks.
export async function requestPersistentStorage(): Promise<void> {
  try {
    await navigator.storage?.persist?.();
  } catch (error) {
    logError("Asking to keep saved data", error);
  }
}
