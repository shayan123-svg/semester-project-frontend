"use client";

import * as React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export interface SegmentedOption {
  value: string;
  label: string;
  /** Optional colored leading dot (used for the 6-city palette). */
  color?: string;
}

interface GlassSegmentedProps {
  options: SegmentedOption[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  className?: string;
  /** Stable layoutId so multiple instances on one page don't share a thumb. */
  layoutId?: string;
  /** `glass` = frosted white thumb (default); `primary` = tinted iOS-blue thumb. */
  variant?: "glass" | "primary";
  size?: "sm" | "md";
}

/**
 * iOS-style segmented control: a spring-animated thumb slides between options
 * inside a recessed glass track. Implements the WAI-ARIA radio-group pattern
 * (roving tabindex; Arrow/Home/End keys move and select).
 */
export function GlassSegmented({
  options,
  value,
  onChange,
  ariaLabel,
  className,
  layoutId = "glass-segmented-thumb",
  variant = "glass",
  size = "md",
}: GlassSegmentedProps) {
  const buttonRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = (activeIndex + 1) % options.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = (activeIndex - 1 + options.length) % options.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = options.length - 1;
    }
    if (next === null) return;
    event.preventDefault();
    onChange(options[next].value);
    buttonRefs.current[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={cn(
        "glass-inset no-scrollbar inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full p-1 backdrop-blur-xl",
        className
      )}
    >
      {options.map((option, index) => {
        const active = index === activeIndex;
        return (
          <button
            key={option.value}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative shrink-0 rounded-full font-medium transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              size === "sm" ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs",
              active
                ? variant === "primary"
                  ? "text-primary-foreground"
                  : "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {active ? (
              <motion.span
                layoutId={layoutId}
                className={cn(
                  "absolute inset-0 rounded-full",
                  variant === "primary"
                    ? "btn-primary-glass"
                    : "bg-white/90 shadow-[0_2px_10px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] dark:bg-white/[0.14]"
                )}
                transition={{
                  type: "spring",
                  stiffness: 420,
                  damping: 34,
                  mass: 0.9,
                }}
              />
            ) : null}
            <span className="relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap">
              {option.color ? (
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: option.color }}
                />
              ) : null}
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
