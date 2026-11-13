import type { ReactNode } from "react";
import { AlertTriangle, Inbox, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/** Consistent empty state explaining missing data or active filters. */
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
        "flex flex-col items-center justify-center rounded-[8px] border border-dashed border-border bg-muted/40 px-6 py-10 text-center",
        className
      )}
    >
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-[6px] border border-border bg-card text-muted-foreground">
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

/** Explicit loading state matching panel geometry. */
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
        "flex items-center gap-2.5 rounded-[8px] border border-border bg-card px-4 py-3 text-[13px] text-muted-foreground",
        className
      )}
    >
      <Loader2 className="h-4 w-4 animate-spin text-primary shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

/** Explicit inline error/notice banner with optional action. */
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
    <div
      role="alert"
      className={cn(
        "flex flex-col gap-3 rounded-[8px] border px-4 py-3 sm:flex-row sm:items-center sm:justify-between",
        isWarning
          ? "border-status-warning/35 bg-status-warning/8 text-foreground"
          : "border-status-danger/35 bg-status-danger/8 text-foreground",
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
    </div>
  );
}
