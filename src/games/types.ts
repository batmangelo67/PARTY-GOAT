import type { ComponentType } from "react";
import type { ArtLoader } from "../art/three-stage";
import type { PackKind } from "../content/schema";
import type { MessageKey } from "../i18n/en";

export interface GameDefinition {
  id: string;
  nameKey: MessageKey;
  descriptionKey: MessageKey;
  icon: string;
  // Hex accent used for the home tile and the setup screen glow.
  color: string;
  // Lazily loads the 3D hero art shown on the setup screen.
  loadArt: ArtLoader<undefined>;
  acceptsKinds: readonly PackKind[];
  SetupScreen: ComponentType;
  PlayScreen: ComponentType;
}
