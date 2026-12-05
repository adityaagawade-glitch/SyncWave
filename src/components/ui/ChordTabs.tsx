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
        className="relative flex flex-row gap-1 rounded-lg border border-[#2A3752] bg-[#161F33] p-1"
      >
        {items.map((item) => (
          <BaseTabs.Tab
            key={item.value}
            value={item.value}
            className="relative z-10 flex-1 cursor-pointer rounded-md px-2.5 py-1 text-center text-xs font-medium text-[#94A3B8] transition-colors data-active:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            {item.label}
          </BaseTabs.Tab>
        ))}
        <BaseTabs.Indicator
          className="absolute rounded-md bg-[#3B82F6] shadow-sm transition-all duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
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
