import type { ReactNode } from "react";
import { twMerge } from "tailwind-merge";

interface ScrollFadeListProps {
  children: ReactNode;
  className?: string;
}

/**
 * Compact scrollable list surface with soft top/bottom mask fade (inspired by dqnamo/lab ScrollFadeList).
 */
export function ScrollFadeList({ children, className }: ScrollFadeListProps) {
  return (
    <div
      className={twMerge(
        "overflow-y-auto [mask-image:linear-gradient(to_bottom,transparent,black_10px,black_calc(100%-12px),transparent)]",
        className
      )}
    >
      {children}
    </div>
  );
}
