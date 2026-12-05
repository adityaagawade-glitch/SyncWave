import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { twMerge } from "tailwind-merge";

interface TabOption<T extends string> {
  value: T;
  label: string;
}

interface ChordTabsProps<T extends string> {
  value: T;
  onValueChange: (value: T) => void;
  items: TabOption<T>[];
  className?: string;
  ariaLabel?: string;
}

/**
 * Sliding-indicator Tabs primitive built on @base-ui/react/tabs (adapted from dqnamo/Chord).
 */
export function ChordTabs<T extends string>({
  value,
  onValueChange,
  items,
  className,
  ariaLabel,
}: ChordTabsProps<T>) {
  return (
    <BaseTabs.Root
      value={value}
      onValueChange={(val) => onValueChange(val as T)}
      className={twMerge("relative", className)}
    >
      <BaseTabs.List
        aria-label={ariaLabel}
        className="relative flex flex-row gap-1 rounded-xl border border-white/[0.1] bg-white/[0.04] p-1 backdrop-blur-md"
      >
        {items.map((item) => (
          <BaseTabs.Tab
            key={item.value}
            value={item.value}
            className="relative z-10 flex-1 cursor-pointer rounded-lg px-2.5 py-1.5 text-center text-xs font-medium text-[#A1A4B0] transition-colors data-active:text-[#0B0C10] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
          >
            {item.label}
          </BaseTabs.Tab>
        ))}
        <BaseTabs.Indicator
          className="absolute rounded-lg bg-[#F4F3EF] shadow-[0_2px_10px_rgba(0,0,0,0.35)] transition-all duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
          style={{
            left: "var(--active-tab-left)",
            top: "var(--active-tab-top)",
            width: "var(--active-tab-width)",
            height: "var(--active-tab-height)",
          }}
        />
      </BaseTabs.List>
    </BaseTabs.Root>
  );
}
