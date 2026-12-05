import type { ComponentPropsWithoutRef, CSSProperties, ReactNode } from "react";
import { twMerge } from "tailwind-merge";

export type TactileButtonDepth = "shallow" | "medium" | "deep";
export type TactileButtonSize = "sm" | "md" | "lg";
export type TactileButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "synced";

export interface TactileButtonProps extends ComponentPropsWithoutRef<"button"> {
  children: ReactNode;
  depth?: TactileButtonDepth;
  size?: TactileButtonSize;
  variant?: TactileButtonVariant;
}

const VARIANT_TOKENS: Record<TactileButtonVariant, CSSProperties> = {
  primary: {
    "--tactile-face": "#3B82F6",
    "--tactile-face-highlight": "#60A5FA",
    "--tactile-content": "#FFFFFF",
    "--tactile-base": "#1D4ED8",
    "--tactile-base-shadow": "#1E3A8A",
  } as CSSProperties,
  secondary: {
    "--tactile-face": "#1E293B",
    "--tactile-face-highlight": "#334155",
    "--tactile-content": "#F8FAFC",
    "--tactile-base": "#0F172A",
    "--tactile-base-shadow": "#020617",
  } as CSSProperties,
  danger: {
    "--tactile-face": "#991B1B",
    "--tactile-face-highlight": "#EF4444",
    "--tactile-content": "#FEE2E2",
    "--tactile-base": "#450A0A",
    "--tactile-base-shadow": "#1F0404",
  } as CSSProperties,
  synced: {
    "--tactile-face": "#15803D",
    "--tactile-face-highlight": "#4ADE80",
    "--tactile-content": "#F0FDF4",
    "--tactile-base": "#14532D",
    "--tactile-base-shadow": "#052E16",
  } as CSSProperties,
  ghost: {
    "--tactile-face": "transparent",
    "--tactile-face-highlight": "transparent",
    "--tactile-content": "#94A3B8",
    "--tactile-base": "transparent",
    "--tactile-base-shadow": "transparent",
  } as CSSProperties,
};

const DEPTH_CLASS: Record<TactileButtonDepth, string> = {
  shallow: "[--tactile-depth:2px]",
  medium: "[--tactile-depth:4px]",
  deep: "[--tactile-depth:6px]",
};

const FACE_SIZE: Record<TactileButtonSize, string> = {
  sm: "h-7 gap-1.5 px-2.5 text-xs rounded-lg",
  md: "h-9 gap-2 px-3.5 text-sm rounded-[10px]",
  lg: "h-11 gap-2.5 px-5 text-sm rounded-xl",
};

const BASE_RADIUS: Record<TactileButtonSize, string> = {
  sm: "rounded-lg",
  md: "rounded-[10px]",
  lg: "rounded-xl",
};

export function TactileButton({
  children,
  className,
  depth = "shallow",
  size = "md",
  variant = "secondary",
  type = "button",
  style,
  ...props
}: TactileButtonProps) {
  if (variant === "ghost") {
    return (
      <button
        type={type}
        style={style}
        className={twMerge(
          "inline-flex items-center justify-center font-medium text-[#94A3B8] hover:bg-[#1E293B]/80 hover:text-white transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 disabled:opacity-45 disabled:pointer-events-none",
          FACE_SIZE[size],
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }

  return (
    <button
      type={type}
      style={{ ...VARIANT_TOKENS[variant], ...style }}
      className={twMerge(
        "group/tactile relative inline-grid w-max shrink-0 cursor-pointer select-none border-0 bg-transparent p-0 pb-[var(--tactile-depth)] leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1120] disabled:pointer-events-none disabled:opacity-45",
        DEPTH_CLASS[depth],
        BASE_RADIUS[size],
        className
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={twMerge(
          "absolute inset-x-0 top-[var(--tactile-depth)] bottom-0 bg-[var(--tactile-base)] shadow-[inset_0_-1px_0_var(--tactile-base-shadow)]",
          BASE_RADIUS[size]
        )}
      />
      <span
        className={twMerge(
          "relative flex items-center justify-center bg-[var(--tactile-face)] font-medium text-[var(--tactile-content)] shadow-[inset_0_1px_0_var(--tactile-face-highlight)] transition-transform duration-150 [transition-timing-function:cubic-bezier(0.23,1,0.32,1)] group-hover/tactile:translate-y-[1px] group-active/tactile:translate-y-[var(--tactile-depth)] motion-reduce:transform-none motion-reduce:transition-none",
          FACE_SIZE[size]
        )}
      >
        {children}
      </span>
    </button>
  );
}
