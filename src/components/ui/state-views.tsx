"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { AlertTriangle, Inbox, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/** Consistent glass empty state explaining missing data or active filters. */
export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "glass-inset flex flex-col items-center justify-center rounded-2xl border-dashed px-6 py-10 text-center",
        className
      )}
    >
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/60 bg-white/60 text-muted-foreground shadow-sm dark:border-white/[0.08] dark:bg-white/[0.06]">
        {icon ?? <Inbox className="h-4 w-4" aria-hidden="true" />}
      </div>
      <p className="text-sm font-semibold text-foreground">{title}</p>
      <p className="mt-1 max-w-md text-[13px] leading-relaxed text-muted-foreground">
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

/** Explicit glass loading state matching panel geometry. */
export function LoadingState({
  message = "Synchronizing telemetry...",
  className,
}: {
  message?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "glass-panel flex items-center gap-2.5 rounded-full px-4 py-3 text-[13px] text-muted-foreground",
        className
      )}
    >
      <Loader2 className="h-4 w-4 animate-spin text-primary shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

/** Explicit inline glass error/notice banner with optional action. */
export function ErrorBanner({
  title,
  message,
  action,
  tone = "danger",
  className,
}: {
  title: string;
  message: string;
  action?: ReactNode;
  tone?: "danger" | "warning";
  className?: string;
}) {
  const isWarning = tone === "warning";
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 380, damping: 30 }}
      role="alert"
      className={cn(
        "flex flex-col gap-3 rounded-2xl border px-4 py-3 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between",
        isWarning
          ? "border-status-warning/30 bg-status-warning/10"
          : "border-status-danger/30 bg-status-danger/10",
        className
      )}
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle
          className={cn(
            "mt-0.5 h-4 w-4 shrink-0",
            isWarning ? "text-status-warning" : "text-status-danger"
          )}
          aria-hidden="true"
        />
        <div>
          <p className="text-[13px] font-semibold">{title}</p>
          <p className="text-[13px] text-muted-foreground">{message}</p>
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </motion.div>
  );
}
