import { ArrowCounterClockwiseIcon, CheckCircleIcon } from "@phosphor-icons/react";
import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { twMerge } from "tailwind-merge";

interface UndoNoticeProps {
  message: string;
  duration?: number;
  onExpire: () => void;
  onUndo: () => void;
  className?: string;
}

/**
 * Timed undo toast with clip-path wipe progress inspired by dqnamo/lab UndoNotice.
 */
export function UndoNotice({
  message,
  duration = 5500,
  onExpire,
  onUndo,
  className,
}: UndoNoticeProps) {
  const [isCounting, setIsCounting] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setIsCounting(true));
    const timer = window.setTimeout(onExpire, duration);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [duration, onExpire]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={twMerge(
        "liquid-glass fixed bottom-5 left-1/2 z-50 flex min-h-10 -translate-x-1/2 items-center justify-between gap-3 rounded-2xl p-1.5 pl-3.5",
        className
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <CheckCircleIcon
          aria-hidden="true"
          className="shrink-0 text-[#B8F34A]"
          size={16}
          weight="fill"
        />
        <p className="truncate text-xs font-medium text-[#F5F7FA]">{message}</p>
      </div>

      <button
        type="button"
        onClick={onUndo}
        className="relative flex h-7 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-[#BFC6D1]/25 bg-[#BFC6D1]/10 px-3 text-xs font-medium text-[#F5F7FA] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[#BFC6D1]/15 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C65A35]"
      >
        <span className="relative z-10 flex items-center gap-1.5 whitespace-nowrap">
          <ArrowCounterClockwiseIcon aria-hidden="true" size={13} weight="bold" />
          Undo
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-[#C65A35]"
          style={{
            transform: isCounting ? "scaleX(0)" : "scaleX(1)",
            transitionDuration: shouldReduceMotion ? "0ms" : `${duration}ms`,
            transitionProperty: "transform",
            transitionTimingFunction: "linear",
          }}
        />
      </button>
    </div>
  );
}
