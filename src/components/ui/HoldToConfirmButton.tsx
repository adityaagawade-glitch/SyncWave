import { useEffect, useRef, useState } from "react";
import { twMerge } from "tailwind-merge";

interface HoldToConfirmButtonProps {
  label: string;
  holdingLabel?: string;
  holdMs?: number;
  onConfirm: () => void;
  disabled?: boolean;
  className?: string;
}

/**
 * Deliberate destructive/reset action inspired by dqnamo/lab HoldToConfirmButton.
 * Fills cleanly while held via pointer or keyboard Space/Enter, preventing accidental data resets.
 */
export function HoldToConfirmButton({
  label,
  holdingLabel = "Keep holding…",
  holdMs = 850,
  onConfirm,
  disabled = false,
  className,
}: HoldToConfirmButtonProps) {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  const stopHold = () => {
    setHolding(false);
    setProgress(0);
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const startHold = () => {
    if (disabled || holding) return;
    setHolding(true);
    startRef.current = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startRef.current;
      const pct = Math.min(1, elapsed / holdMs);
      setProgress(pct);
      if (pct >= 1) {
        stopHold();
        onConfirm();
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => stopHold, []);

  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={startHold}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") stopHold();
      }}
      className={twMerge(
        "relative overflow-hidden h-8 px-3 rounded-md border border-red-500/40 bg-red-500/10 text-xs font-medium text-red-200 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 disabled:opacity-45 disabled:pointer-events-none",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 bg-red-500/35 transition-none"
        style={{ width: `${Math.round(progress * 100)}%` }}
      />
      <span className="relative z-10">{holding ? holdingLabel : label}</span>
    </button>
  );
}
