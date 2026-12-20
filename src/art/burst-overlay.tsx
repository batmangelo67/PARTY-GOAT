import { useEffect, useState } from "react";
import { BURST_CAMERA_Z, BURST_FOV, BURST_SECONDS, type BurstStyle } from "./burst-config";
import { ThreeStage, type ArtLoader } from "./three-stage";

const LOADERS: Record<BurstStyle, ArtLoader<undefined>> = {
  party: () => import("./burst-art").then((module) => module.buildPartyBurst),
  boom: () => import("./burst-art").then((module) => module.buildBoomBurst),
};

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Full-screen 3D confetti or explosion that plays once and removes itself. Never blocks taps.
export function BurstOverlay({ style }: { style: BurstStyle }) {
  const [visible, setVisible] = useState(() => !prefersReducedMotion());
  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => setVisible(false), BURST_SECONDS * 1000);
    return () => window.clearTimeout(timer);
  }, [visible]);
  if (!visible) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-40">
      <ThreeStage load={LOADERS[style]} params={undefined} fov={BURST_FOV} cameraZ={BURST_CAMERA_Z} className="h-full w-full" />
    </div>
  );
}
