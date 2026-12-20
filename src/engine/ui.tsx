import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router";
import { useT } from "../i18n/use-t";
import { avatarColor, avatarInitial } from "./avatar";

interface ScreenProps {
  title?: ReactNode;
  backTo?: string;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
  // Hex color for the soft glow at the top of the screen.
  accent?: string;
}

const GLOW_ALPHA_HEX = "30";

export function Screen({ title, backTo, footer, children, className = "", accent }: ScreenProps) {
  const t = useT();
  const glow = accent ? { backgroundImage: `radial-gradient(120% 55% at 50% -12%, ${accent}${GLOW_ALPHA_HEX}, transparent 70%)` } : undefined;
  return (
    <div className={`flex h-[100dvh] flex-col bg-ink ${className}`} style={glow}>
      {(title || backTo) && (
        <header className="pt-safe px-safe flex min-h-[4.5rem] items-center gap-2 pb-2">
          {backTo && (
            <Link
              to={backTo}
              aria-label={t("common.back")}
              className="press -ml-2 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-panel/70 text-2xl text-text active:bg-raised"
            >
              ←
            </Link>
          )}
          <h1 className="truncate text-2xl font-black tracking-tight">{title}</h1>
        </header>
      )}
      <main className={`screen-enter px-safe flex-1 overflow-y-auto overscroll-contain pb-6 ${title || backTo ? "" : "pt-safe"}`}>
        {children}
      </main>
      {footer && <footer className="px-safe pb-safe border-t border-line/60 bg-ink pt-3">{footer}</footer>}
    </div>
  );
}

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-accent text-accent-ink shadow-chunky active:brightness-90",
  secondary: "bg-raised text-text shadow-chunky active:bg-line",
  ghost: "bg-transparent text-muted active:bg-raised",
  danger: "bg-danger text-ink active:brightness-90",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export function Button({ variant = "primary", className = "", type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`press min-h-tap w-full rounded-2xl px-5 text-lg font-extrabold disabled:opacity-40 ${BUTTON_VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}

interface SectionProps {
  title: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
  id?: string;
}

export function Section({ title, aside, children, id }: SectionProps) {
  return (
    <section id={id} className="mt-6 scroll-mt-4">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-bold uppercase tracking-widest text-muted">{title}</h2>
        {aside && <span className="text-sm text-muted">{aside}</span>}
      </div>
      {children}
    </section>
  );
}

interface ToggleProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Toggle({ label, checked, onChange }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="press flex min-h-tap w-full items-center justify-between gap-4 rounded-2xl bg-panel px-4 py-3 text-left active:bg-raised"
    >
      <span className="font-semibold">{label}</span>
      <span className={`relative h-8 w-14 shrink-0 rounded-full transition ${checked ? "bg-accent" : "bg-line"}`}>
        <span
          className={`absolute top-1 h-6 w-6 rounded-full bg-text transition-all ${checked ? "left-7 bg-accent-ink" : "left-1"}`}
        />
      </span>
    </button>
  );
}

interface SegmentedProps<T extends string | number> {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}

export function Segmented<T extends string | number>({ options, value, onChange, ariaLabel }: SegmentedProps<T>) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="flex gap-1 rounded-2xl bg-panel p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          onClick={() => onChange(option.value)}
          className={`press min-h-12 flex-1 rounded-xl px-2 text-base font-bold ${
            option.value === value ? "bg-accent text-accent-ink shadow-chunky" : "text-muted active:bg-raised"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

interface StepperProps {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
}

export function Stepper({ value, min, max, onChange, label }: StepperProps) {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-panel p-1">
      <button
        type="button"
        aria-label={`${label} −`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className="press h-12 w-14 rounded-xl bg-raised text-2xl font-bold active:bg-line disabled:opacity-30"
      >
        −
      </button>
      <span key={value} className="pop-in text-2xl font-black tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        aria-label={`${label} +`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className="press h-12 w-14 rounded-xl bg-raised text-2xl font-bold active:bg-line disabled:opacity-30"
      >
        +
      </button>
    </div>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "error"; children: ReactNode }) {
  const toneClass = tone === "error" ? "border-danger/50 bg-danger/10 text-danger" : "border-line bg-panel text-muted";
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`rounded-2xl border px-4 py-3 text-sm ${toneClass}`}>
      {children}
    </p>
  );
}

export function BigCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`pop-in flex flex-col items-center justify-center rounded-card border border-line/60 bg-panel px-6 py-10 text-center shadow-lift ${className}`}>
      {children}
    </div>
  );
}

const AVATAR_SIZES = {
  sm: "h-8 w-8 text-sm",
  md: "h-11 w-11 text-lg",
  lg: "h-24 w-24 text-5xl",
} as const;

export function PlayerAvatar({ name, seat, size = "md" }: { name: string; seat: number; size?: keyof typeof AVATAR_SIZES }) {
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full font-black text-ink shadow-chunky ${AVATAR_SIZES[size]}`}
      style={{ backgroundColor: avatarColor(seat) }}
    >
      {avatarInitial(name)}
    </span>
  );
}
