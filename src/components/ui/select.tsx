"use client";

import * as React from "react";
import { Select as BaseSelect } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
}

interface SimpleSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  ariaLabel: string;
  placeholder?: string;
  className?: string;
}

/** Accessible Base UI Select wrapper styled with liquid-glass tokens. */
export function SimpleSelect({
  value,
  onValueChange,
  options,
  ariaLabel,
  placeholder = "Select...",
  className,
}: SimpleSelectProps) {
  const selectedLabel =
    options.find((opt) => opt.value === value)?.label ?? placeholder;

  return (
    <BaseSelect.Root
      value={value}
      onValueChange={(next) => {
        if (typeof next === "string") onValueChange(next);
      }}
    >
      <BaseSelect.Trigger
        aria-label={ariaLabel}
        className={cn(
          "inline-flex h-9 min-w-[168px] items-center justify-between gap-2 rounded-full border border-white/55 bg-[var(--glass-weak)] px-3.5 text-[13px] font-medium text-foreground backdrop-blur-xl transition-colors cursor-pointer",
          "hover:bg-[var(--glass-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          className
        )}
      >
        <span className="truncate">{selectedLabel}</span>
        <BaseSelect.Icon className="text-muted-foreground shrink-0">
          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
        </BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner sideOffset={6} align="start" className="z-50">
          <BaseSelect.Popup className="glass-pop min-w-[180px] rounded-2xl p-1.5 text-popover-foreground outline-none">
            <BaseSelect.List className="max-h-64 overflow-y-auto">
              {options.map((opt) => (
                <BaseSelect.Item
                  key={opt.value}
                  value={opt.value}
                  className="flex cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-[13px] text-foreground outline-none transition-colors data-[highlighted]:bg-primary/10 data-[highlighted]:text-accent-foreground data-[selected]:font-medium"
                >
                  <BaseSelect.ItemText>{opt.label}</BaseSelect.ItemText>
                  <BaseSelect.ItemIndicator>
                    <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  </BaseSelect.ItemIndicator>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
