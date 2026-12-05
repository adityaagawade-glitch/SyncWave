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
    "--tactile-face": "#F4F3EF",
    "--tactile-face-highlight": "#FFFFFF",
    "--tactile-content": "#0B0B0D",
    "--tactile-base": "#B5B3AB",
    "--tactile-base-shadow": "#7D7B74",
  } as CSSProperties,
  secondary: {
    "--tactile-face": "#1E2028",
    "--tactile-face-highlight": "#2E313D",
    "--tactile-content": "#F4F3EF",
    "--tactile-base": "#111216",
    "--tactile-base-shadow": "#050507",
  } as CSSProperties,
  danger: {
    "--tactile-face": "#8E282C",
    "--tactile-face-highlight": "#D94C51",
    "--tactile-content": "#FEECEC",
    "--tactile-base": "#491214",
    "--tactile-base-shadow": "#240809",
  } as CSSProperties,
  synced: {
    "--tactile-face": "#1D6E49",
    "--tactile-face-highlight": "#30A46C",
    "--tactile-content": "#EEFBF4",
    "--tactile-base": "#11412B",
    "--tactile-base-shadow": "#072015",
  } as CSSProperties,
  ghost: {
    "--tactile-face": "transparent",
    "--tactile-face-highlight": "transparent",
    "--tactile-content": "#9B9DA6",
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
          "inline-flex items-center justify-center font-medium text-[#9B9DA6] hover:bg-[#1E2028] hover:text-[#F4F3EF] transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D3F] disabled:opacity-45 disabled:pointer-events-none",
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
        "group/tactile relative inline-grid w-max shrink-0 cursor-pointer select-none border-0 bg-transparent p-0 pb-[var(--tactile-depth)] leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D3F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0B0D] disabled:pointer-events-none disabled:opacity-45",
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
