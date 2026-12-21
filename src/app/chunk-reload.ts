// After an app update the old page may ask for a screen file that no longer exists. Reloading picks up the new version.
const CHUNK_ERROR = /dynamically imported module|importing a module script failed|unable to preload/i;
const RELOAD_KEY = "chunk-reload-at";
const RELOAD_COOLDOWN_MS = 30_000;

export function isChunkLoadError(error: unknown): boolean {
  return error instanceof Error && CHUNK_ERROR.test(error.message);
}

// One reload per cooldown, so a file that is really missing ends on the error screen instead of a reload loop.
export function canReload(lastReloadAt: number | null, now: number): boolean {
  return lastReloadAt === null || now - lastReloadAt > RELOAD_COOLDOWN_MS;
}

export function reloadForNewVersion(): boolean {
  const stored = Number(sessionStorage.getItem(RELOAD_KEY)) || null;
  if (!canReload(stored, Date.now())) return false;
  sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  window.location.reload();
  return true;
}
