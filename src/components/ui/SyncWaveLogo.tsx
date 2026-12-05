import { twMerge } from "tailwind-merge";

interface SyncWaveLogoProps {
  className?: string;
  showWordmark?: boolean;
  size?: "sm" | "md";
}

/**
 * Custom SyncWave geometric brand mark: twin phased waves locking state planes.
 */
export function SyncWaveLogo({
  className,
  showWordmark = true,
  size = "sm",
}: SyncWaveLogoProps) {
  const iconDim = size === "md" ? "h-7 w-7" : "h-6 w-6";
  const textSize = size === "md" ? "text-base" : "text-sm";

  return (
    <span className={twMerge("inline-flex items-center gap-2 select-none", className)}>
      <svg
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className={twMerge(iconDim, "shrink-0")}
      >
        <rect width="32" height="32" rx="8" fill="#18191F" />
        <rect x="0.5" y="0.5" width="31" height="31" rx="7.5" stroke="#393C48" />
        <path
          d="M6.5 12.5C9.4 8.7 13 8.7 16 12.5C19 16.3 22.6 16.3 25.5 12.5"
          stroke="#F4F3EF"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path
          d="M6.5 19.5C9.4 15.7 13 15.7 16 19.5C19 23.3 22.6 23.3 25.5 19.5"
          stroke="#E85D3F"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <circle cx="16" cy="16" r="1.7" fill="#30A46C" />
      </svg>
      {showWordmark && (
        <span
          className={twMerge(
            "font-mono-head font-bold tracking-tight text-[#F4F3EF]",
            textSize
          )}
        >
          SyncWave
        </span>
      )}
    </span>
  );
}
