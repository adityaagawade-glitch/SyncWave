const SIZE_MAP = {
  sm: 30,
  md: 34,
  lg: 38,
} as const;

export function SyncWaveLogo({
  size = "md",
  showWordmark = true,
  className = "",
}: {
  size?: number | "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}) {
  const px = typeof size === "number" ? size : SIZE_MAP[size];

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={px}
        height={px}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="10"
          fill="#090A0C"
          stroke="rgba(191,198,209,0.20)"
          strokeWidth="1.25"
        />
        <path
          d="M7.5 15.5C10.5 10.5 14.5 10.5 18 15.5C21.5 20.5 25.5 20.5 28.5 15.5"
          stroke="#BFC6D1"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path
          d="M7.5 21.5C10.5 16.5 14.5 16.5 18 21.5C21.5 26.5 25.5 26.5 28.5 21.5"
          stroke="#C65A35"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      </svg>
      {showWordmark && (
        <span className="font-semibold tracking-tight text-[#F2F3F5] text-[15px]">
          SyncWave
        </span>
      )}
    </span>
  );
}
