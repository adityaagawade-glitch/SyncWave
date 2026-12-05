import {
  AnimatePresence,
  animate,
  type HTMLMotionProps,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import {
  forwardRef,
  type Key,
  type ReactNode,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import { twMerge } from "tailwind-merge";

type DynamicButtonTone = "default" | "primary" | "success" | "warning" | "danger";
type DynamicButtonSize = "sm" | "md";

const uiEaseOut = [0.23, 1, 0.32, 1] as const;
const resizeSpring = { bounce: 0, duration: 0.34, type: "spring" } as const;

const TONE_CLASSES: Record<DynamicButtonTone, string> = {
  default:
    "border-white/[0.11] bg-white/[0.05] text-[#F4F3EF] backdrop-blur-md hover:bg-white/[0.09]",
  primary:
    "border-[#FF6B4A]/45 bg-[#FF6B4A]/15 text-[#FFA08B] backdrop-blur-md hover:bg-[#FF6B4A]/25",
  success:
    "border-[#2DD4BF]/40 bg-[#2DD4BF]/14 text-[#7CEEE0] backdrop-blur-md hover:bg-[#2DD4BF]/24",
  warning:
    "border-[#F5A623]/40 bg-[#F5A623]/14 text-[#F8CA74] backdrop-blur-md hover:bg-[#F5A623]/24",
  danger:
    "border-[#F25F5C]/45 bg-[#F25F5C]/15 text-[#F99B99] backdrop-blur-md hover:bg-[#F25F5C]/25",
};

const SIZE_CLASSES: Record<DynamicButtonSize, { button: string; content: string }> = {
  sm: { button: "h-7 rounded-full text-xs", content: "px-2.5" },
  md: { button: "h-9 rounded-[10px] text-sm", content: "px-3.5" },
};

function toSegments(text: string) {
  const occurrences = new Map<string, number>();
  return text
    .split(/(\s+)/)
    .filter(Boolean)
    .map((segment) => {
      const occurrence = occurrences.get(segment) ?? 0;
      occurrences.set(segment, occurrence + 1);
      return { key: `${segment}:${occurrence}`, text: segment };
    });
}

function MorphText({ children }: { children: string }) {
  const shouldReduceMotion = useReducedMotion();
  const segments = useMemo(() => toSegments(children), [children]);
  const offset = shouldReduceMotion ? 0 : 7;
  const blur = shouldReduceMotion ? "blur(0px)" : "blur(2px)";

  return (
    <span className="relative inline-flex whitespace-pre">
      <AnimatePresence initial={false} mode="popLayout">
        {segments.map((segment, index) => (
          <motion.span
            key={segment.key}
            initial={{ filter: blur, opacity: 0, y: offset }}
            animate={{
              filter: "blur(0px)",
              opacity: 1,
              y: 0,
              transition: {
                delay: shouldReduceMotion ? 0 : Math.min(index * 0.035, 0.12),
                duration: 0.2,
                ease: uiEaseOut,
              },
            }}
            exit={{
              filter: blur,
              opacity: 0,
              y: -offset,
              transition: { duration: 0.15, ease: uiEaseOut },
            }}
            layout={shouldReduceMotion ? false : "position"}
            transition={{ layout: resizeSpring }}
            className="inline-block"
          >
            {segment.text}
          </motion.span>
        ))}
      </AnimatePresence>
    </span>
  );
}

export type DynamicButtonProps = Omit<
  HTMLMotionProps<"button">,
  "animate" | "children" | "initial" | "ref" | "transition"
> & {
  children: string;
  icon?: ReactNode;
  iconKey?: Key;
  size?: DynamicButtonSize;
  tone?: DynamicButtonTone;
};

/**
 * Width-morphing stateful button inspired by dqnamo/lab DynamicButtonV2.
 */
export const DynamicButton = forwardRef<HTMLButtonElement, DynamicButtonProps>(
  function DynamicButton(
    {
      children,
      className,
      icon,
      iconKey,
      size = "sm",
      style,
      tone = "default",
      type = "button",
      ...props
    },
    forwardedRef
  ) {
    const shouldReduceMotion = useReducedMotion();
    const buttonRef = useRef<HTMLButtonElement>(null);
    const contentRef = useRef<HTMLSpanElement>(null);
    const hasMeasuredRef = useRef(false);
    const width = useMotionValue<number | "auto">("auto");

    useImperativeHandle(forwardedRef, () => buttonRef.current as HTMLButtonElement);

    const syncWidth = useCallback(() => {
      const button = buttonRef.current;
      const content = contentRef.current;
      if (!button || !content) return;
      const borderWidth = button.offsetWidth - button.clientWidth;
      const nextWidth = content.offsetWidth + borderWidth;
      if (nextWidth === width.get()) return;
      if (!hasMeasuredRef.current || shouldReduceMotion) {
        hasMeasuredRef.current = true;
        width.jump(nextWidth);
        return;
      }
      animate(width, nextWidth, resizeSpring);
    }, [shouldReduceMotion, width]);

    useLayoutEffect(() => {
      syncWidth();
    }, [children, icon, size, syncWidth]);

    useEffect(() => {
      const content = contentRef.current;
      if (!content || typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver(syncWidth);
      observer.observe(content);
      return () => observer.disconnect();
    }, [syncWidth]);

    return (
      <motion.button
        {...props}
        ref={buttonRef}
        type={type}
        style={{ ...style, width }}
        className={twMerge(
          "inline-flex shrink-0 cursor-pointer items-center overflow-hidden whitespace-nowrap border font-medium transition-[color,background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 disabled:opacity-45 disabled:pointer-events-none",
          SIZE_CLASSES[size].button,
          TONE_CLASSES[tone],
          className
        )}
      >
        <span aria-live="polite" className="sr-only">
          {children}
        </span>
        <span
          ref={contentRef}
          aria-hidden="true"
          className={twMerge(
            "inline-flex w-max shrink-0 items-center gap-1.5",
            SIZE_CLASSES[size].content
          )}
        >
          {icon != null && (
            <span className="relative inline-grid size-3.5 shrink-0 place-items-center">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={iconKey ?? children}
                  initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.5 }}
                  transition={{ duration: 0.18, ease: uiEaseOut }}
                  className="col-start-1 row-start-1 flex items-center justify-center"
                >
                  {icon}
                </motion.span>
              </AnimatePresence>
            </span>
          )}
          <MorphText>{children}</MorphText>
        </span>
      </motion.button>
    );
  }
);
