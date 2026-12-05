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
        className="relative flex flex-row gap-1 rounded-lg border border-[#272932] bg-[#121317] p-1"
      >
        {items.map((item) => (
          <BaseTabs.Tab
            key={item.value}
            value={item.value}
            className="relative z-10 flex-1 cursor-pointer rounded-md px-2.5 py-1 text-center text-xs font-medium text-[#9B9DA6] transition-colors data-active:text-[#0B0B0D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D3F]"
          >
            {item.label}
          </BaseTabs.Tab>
        ))}
        <BaseTabs.Indicator
          className="absolute rounded-md bg-[#F4F3EF] shadow-sm transition-all duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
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
