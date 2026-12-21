import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { markProgress } from "./game-session";
import { readSwipe, swipeTilt } from "./swipe";
import { BigCard } from "./ui";

const DRAG_START_PX = 8;
const FLY_MS = 150;
const FLY_DISTANCE = "130vw";

interface SwipeCardProps {
  canBack: boolean;
  disabled: boolean;
  onNext: () => Promise<void> | void;
  onBack: () => void;
  children: ReactNode;
  className?: string;
}

interface Drag {
  x: number;
  y: number;
  at: number;
  active: boolean;
}

// The top card of a deck: follows the finger, flies off when swiped. Vertical drags still scroll the page.
export function SwipeCard({ canBack, disabled, onNext, onBack, children, className = "" }: SwipeCardProps) {
  const drag = useRef<Drag | null>(null);
  const [dx, setDx] = useState(0);
  const [leaving, setLeaving] = useState<"next" | "back" | null>(null);

  const down = (event: PointerEvent) => {
    if (disabled || leaving) return;
    drag.current = { x: event.clientX, y: event.clientY, at: event.timeStamp, active: false };
  };

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current) return;
    const x = event.clientX - current.x;
    if (!current.active) {
      if (Math.abs(x) < DRAG_START_PX || Math.abs(x) < Math.abs(event.clientY - current.y)) return;
      current.active = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    setDx(x);
  };

  const release = (event: PointerEvent) => {
    const current = drag.current;
    drag.current = null;
    if (!current?.active) return;
    const result = readSwipe(event.clientX - current.x, event.timeStamp - current.at, canBack);
    if (result === "none") return setDx(0);
    markProgress();
    setLeaving(result);
    window.setTimeout(() => void deal(result), FLY_MS);
  };

  // A dealt card replaces this one; if drawing failed, the old card slides back in.
  const deal = async (result: "next" | "back") => {
    if (result === "next") await onNext();
    else onBack();
    setLeaving(null);
    setDx(0);
  };

  const cancel = () => {
    drag.current = null;
    setDx(0);
  };

  const shift = leaving ? `${leaving === "next" ? "-" : ""}${FLY_DISTANCE}` : `${dx}px`;
  return (
    <div className="relative">
      <span aria-hidden className="absolute inset-x-6 -bottom-3 top-6 rounded-card bg-panel/50 ring-1 ring-white/5" />
      <span aria-hidden className="absolute inset-x-3 -bottom-1.5 top-3 rounded-card bg-panel/80 ring-1 ring-white/5" />
      <div
        data-swipe-card=""
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={cancel}
        className={`relative touch-pan-y ${drag.current ? "" : "transition-transform duration-150 ease-out"}`}
        style={dx === 0 && !leaving ? undefined : { transform: `translateX(${shift}) rotate(${swipeTilt(dx)}deg)` }}
      >
        <BigCard className={className}>{children}</BigCard>
      </div>
    </div>
  );
}
