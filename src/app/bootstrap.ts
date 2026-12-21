import { hydrateContent } from "../content/content-store";
import { hydrateGameConfigs } from "../engine/game-config";
import { hydratePlayLog } from "../engine/play-log-store";
import { hydratePlayers } from "../engine/players-store";
import { hydrateScoreboard } from "../engine/scoreboard-store";
import { installAudioUnlock } from "../engine/sound";
import "../games/registry";
import { requestPersistentStorage } from "../storage/persist";
import { hydrateInstallHint } from "./install-hint-store";
import { hydrateSettings } from "./settings-store";

// Loads everything saved on this phone; also run after a backup is restored.
export async function hydrateAll(): Promise<void> {
  await Promise.all([
    hydrateSettings(),
    hydratePlayers(),
    hydrateContent(),
    hydrateGameConfigs(),
    hydratePlayLog(),
    hydrateScoreboard(),
    hydrateInstallHint(),
  ]);
}

export async function bootstrap(): Promise<void> {
  await hydrateAll();
  void requestPersistentStorage();
  installAudioUnlock();
}
