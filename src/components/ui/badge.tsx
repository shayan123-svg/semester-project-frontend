import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border border-white/55 px-2.5 py-0.5 text-[11px] font-medium leading-tight tracking-wide backdrop-blur-md transition-colors dark:border-white/[0.08]",
  {
    variants: {
      tone: {
        neutral: "bg-white/50 text-muted-foreground dark:bg-white/[0.06]",
        primary: "bg-primary/10 text-accent-foreground",
        success:
          "border-status-success/25 bg-status-success/10 text-status-success",
        warning:
          "border-status-warning/25 bg-status-warning/10 text-status-warning",
        danger:
          "border-status-danger/25 bg-status-danger/10 text-status-danger",
        info: "border-status-info/25 bg-status-info/10 text-status-info",
      },
    },
    defaultVariants: {
      tone: "neutral",
    },
  }
);

export interface StatusBadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

/** Semantic glass status pill for telemetry states, anomalies, and AG-UI connectivity. */
export function StatusBadge({
  className,
  tone,
  dot = false,
  children,
  ...props
}: StatusBadgeProps) {
  return (
    <span className={cn(badgeVariants({ tone }), className)} {...props}>
      {dot ? (
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-current shrink-0"
        />
      ) : null}
      {children}
    </span>
  );
}
