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
}

/**
 * iOS-style segmented control: a spring-animated frosted thumb slides between
 * options inside a recessed glass track. The signature liquid-glass interaction.
 */
export function GlassSegmented({
  options,
  value,
  onChange,
  ariaLabel,
  className,
  layoutId = "glass-segmented-thumb",
}: GlassSegmentedProps) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        "glass-inset inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full p-1 backdrop-blur-xl",
        className
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {active ? (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-full bg-white/90 shadow-[0_2px_10px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] dark:bg-white/[0.14]"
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
