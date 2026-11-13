"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { Drawer } from "vaul";
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Database,
  Menu,
  Moon,
  Search,
  SlidersHorizontal,
  Sun,
  Workflow,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAguiStore } from "@/store/agui-store";
import { REWDP_CITY_BASELINES } from "@/data/rewdp-reference";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CommandPalette } from "@/components/shell/command-palette";

const NAV_ITEMS = [
  { href: "/", label: "Overview", icon: Activity, subtitle: "Grid & Climate" },
  { href: "/explorer", label: "Dataset Audit", icon: Database, subtitle: "REWD-P Inventory" },
  { href: "/agent", label: "AG-UI Workbench", icon: Workflow, subtitle: "Shared State" },
  { href: "/settings", label: "Protocol Config", icon: SlidersHorizontal, subtitle: "Backend Hookup" },
] as const;

function getStatusBadgeProps(status: ReturnType<typeof useAguiStore.getState>["connectionStatus"]) {
  switch (status) {
    case "streaming":
      return { tone: "info" as const, label: "AG-UI Streaming" };
    case "connecting":
      return { tone: "info" as const, label: "Connecting" };
    case "interrupted":
      return { tone: "warning" as const, label: "Approval Pending" };
    case "error":
      return { tone: "danger" as const, label: "AG-UI Error" };
    case "idle":
      return { tone: "success" as const, label: "AG-UI Ready" };
    default:
      return { tone: "warning" as const, label: "Backend Pending" };
  }
}

/** Persistent Editorial Grid Telemetry shell with collapsible sidebar, mobile drawer, and ⌘K palette. */
export function AppShell({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [cmdOpen, setCmdOpen] = React.useState(false);

  const selectedCity = useAguiStore((s) => s.sharedState.selectedCity);
  const stateRevision = useAguiStore((s) => s.stateRevision);
  const connectionStatus = useAguiStore((s) => s.connectionStatus);

  const activeCityName =
    selectedCity === "all"
      ? "All 6 Cities"
      : REWDP_CITY_BASELINES.find((c) => c.id === selectedCity)?.name ?? selectedCity;

  const statusMeta = getStatusBadgeProps(connectionStatus);

  const navContent = (isCompact: boolean, onNavigate?: () => void) => (
    <nav aria-label="Primary navigation" className="flex flex-col gap-1 px-2.5 py-3">
      {NAV_ITEMS.map((item) => {
        const active =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            title={isCompact ? item.label : undefined}
            className={cn(
              "group flex items-center gap-2.5 rounded-[6px] px-2.5 py-2 text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "bg-accent text-accent-foreground border border-primary/20"
                : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground border border-transparent"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!isCompact ? (
              <span className="flex flex-col leading-tight min-w-0">
                <span className="truncate">{item.label}</span>
                <span className="text-[11px] font-normal text-muted-foreground truncate">
                  {item.subtitle}
                </span>
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Desktop collapsible sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col shrink-0 border-r border-border bg-card transition-[width] duration-200",
          collapsed ? "w-[64px]" : "w-[240px]"
        )}
      >
        <div className="flex h-[52px] items-center justify-between border-b border-border px-3">
          <Link
            href="/"
            className="flex items-center gap-2 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-[4px]"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] bg-primary text-primary-foreground">
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            {!collapsed ? (
              <span className="flex flex-col leading-none">
                <span className="text-[13px] font-semibold tracking-tight text-foreground">
                  REWD-P Grid
                </span>
                <span className="font-mono text-[10px] text-muted-foreground mt-0.5">
                  AG-UI WORKBENCH
                </span>
              </span>
            ) : null}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex h-7 w-7 items-center justify-center rounded-[4px] text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">{navContent(collapsed)}</div>

        {!collapsed ? (
          <div className="border-t border-border p-3 text-[11px] text-muted-foreground">
            <div className="flex items-center justify-between">
              <span>Shared State Rev</span>
              <span className="font-mono font-medium text-foreground tabular-nums">
                r{stateRevision}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between">
              <span>Dataset Scope</span>
              <span className="font-mono text-foreground truncate max-w-[110px]">
                {activeCityName}
              </span>
            </div>
          </div>
        ) : null}
      </aside>

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top utility bar */}
        <header className="sticky top-0 z-30 flex h-[52px] items-center justify-between gap-3 border-b border-border bg-card/95 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            {/* Mobile drawer trigger */}
            <Drawer.Root open={mobileOpen} onOpenChange={setMobileOpen} direction="left">
              <Drawer.Trigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-label="Open navigation menu"
                >
                  <Menu className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Drawer.Trigger>
              <Drawer.Portal>
                <Drawer.Overlay className="fixed inset-0 z-40 bg-black/40" />
                <Drawer.Content className="fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-border bg-card outline-none">
                  <Drawer.Title className="sr-only">Navigation Menu</Drawer.Title>
                  <div className="flex h-[52px] items-center gap-2 border-b border-border px-4">
                    <span className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-primary text-primary-foreground">
                      <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="text-[13px] font-semibold">REWD-P Grid</span>
                  </div>
                  <div className="flex-1 overflow-y-auto">
                    {navContent(false, () => setMobileOpen(false))}
                  </div>
                </Drawer.Content>
              </Drawer.Portal>
            </Drawer.Root>

            <div className="flex min-w-0 items-center gap-2">
              <span className="truncate text-[13px] font-semibold text-foreground">
                {title}
              </span>
              <span className="hidden sm:inline-block text-border">/</span>
              <span className="hidden sm:inline-block font-mono text-[11px] text-muted-foreground">
                {activeCityName}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="hidden sm:inline-flex h-8 items-center gap-2 rounded-[6px] border border-border bg-background px-2.5 text-xs text-muted-foreground hover:text-foreground hover:border-foreground/25 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Open command menu"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Quick jump</span>
              <kbd className="rounded-[4px] border border-border bg-muted px-1 font-mono text-[10px]">
                ⌘K
              </kbd>
            </button>

            <Link
              href="/agent"
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-[4px]"
            >
              <StatusBadge tone={statusMeta.tone} dot>
                {statusMeta.label}
              </StatusBadge>
            </Link>

            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle color theme"
              onClick={() =>
                setTheme(mounted && resolvedTheme === "dark" ? "light" : "dark")
              }
            >
              {mounted && resolvedTheme === "dark" ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col gap-1 border-b border-border pb-4">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {title}
            </h1>
            {description ? (
              <p className="max-w-3xl text-[13px] leading-relaxed text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
          {children}
        </main>
      </div>

      <CommandPalette open={cmdOpen} onOpenChange={setCmdOpen} />
    </div>
  );
}
