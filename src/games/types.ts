import type { ComponentType } from "react";
import type { ArtLoader } from "../art/three-stage";
import type { PackKind } from "../content/schema";
import type { PackAccess } from "../engine/game-config";
import type { MessageKey } from "../i18n/en";

export interface GameDefinition {
  id: string;
  nameKey: MessageKey;
  descriptionKey: MessageKey;
  // A few words for the home tile, and the steps shown under "How to play".
  taglineKey: MessageKey;
  ruleKeys: readonly MessageKey[];
  // The smallest group the game works with.
  minPlayers: number;
  // Accent colour and 48x48 glyph used for the game's badge, tile and in-game tint.
  accent: string;
  Glyph: ComponentType;
  // Optional 3D hero for the setup screen; games without one get the shared party scene around their badge.
  loadArt?: ArtLoader<undefined>;
  acceptsKinds: readonly PackKind[];
  packs: PackAccess;
  SetupScreen: ComponentType;
  PlayScreen: ComponentType;
}
