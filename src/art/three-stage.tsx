import { useEffect, useRef, useState, type ReactNode } from "react";
import { logError } from "../engine/logger";
import type { ArtBuilder } from "./stage-runtime";

export type ArtLoader<P> = () => Promise<ArtBuilder<P>>;

interface ThreeStageProps<P> {
  load: ArtLoader<P>;
  params: P;
  fallback?: ReactNode;
  className?: string;
  fov?: number;
  cameraZ?: number;
  onTap?: () => void;
}

const DEFAULT_FOV = 35;
const DEFAULT_CAMERA_Z = 7;

// Settings > Animations off, or the phone's Reduce Motion: draw one still frame instead of animating.
export function prefersReducedMotion(): boolean {
  if (document.documentElement.dataset.motion === "off") return true;
  return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Loads three.js on demand and mounts one art scene. Shows the fallback until it's ready or if WebGL is missing.
export function ThreeStage<P>({
  load,
  params,
  fallback,
  className = "",
  fov = DEFAULT_FOV,
  cameraZ = DEFAULT_CAMERA_Z,
  onTap,
}: ThreeStageProps<P>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const paramsRef = useRef(params);
  paramsRef.current = params;
  const tapRef = useRef(onTap);
  tapRef.current = onTap;
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let cancelled = false;
    let teardown: (() => void) | undefined;
    Promise.all([import("./stage-runtime"), load()])
      .then(([runtime, build]) => {
        if (cancelled) return;
        teardown = runtime.mountStage(container, build, {
          getParams: () => paramsRef.current,
          reducedMotion: prefersReducedMotion(),
          fov,
          cameraZ,
          onTap: () => tapRef.current?.(),
        });
        setReady(true);
      })
      .catch((error: unknown) =>
        logError("Drawing 3D art — this device may not support WebGL, so the plain icon is shown instead", error),
      );
    return () => {
      cancelled = true;
      teardown?.();
      setReady(false);
    };
  }, [load, fov, cameraZ]);

  return (
    <div className={`relative ${className}`} aria-hidden>
      {!ready && fallback && <div className="absolute inset-0 flex items-center justify-center">{fallback}</div>}
      <div ref={containerRef} className={`absolute inset-0 transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`} />
    </div>
  );
}
