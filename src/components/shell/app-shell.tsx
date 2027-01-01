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
  Cpu,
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
  { href: "/predict", label: "ML Predictor", icon: Cpu, subtitle: "Client-Side JS" },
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

/** Liquid-glass shell with translucent collapsible sidebar, mobile drawer, and ⌘K palette. */
export function AppShell({
  title,
  description,
  header,
  children,
}: {
  title: string;
  description?: string;
  /** Optional custom page header that replaces the default title block (e.g. Overview hero). */
  header?: React.ReactNode;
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
              "group flex items-center gap-2.5 rounded-full px-3 py-2 text-[13px] font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "bg-white/85 text-foreground shadow-[0_2px_10px_rgba(15,23,42,0.1),inset_0_1px_0_rgba(255,255,255,0.9)] dark:bg-white/[0.12]"
                : "text-muted-foreground hover:bg-white/45 hover:text-foreground dark:hover:bg-white/[0.07]"
            )}
          >
            <Icon className={cn("h-4 w-4 shrink-0", active && "text-primary")} aria-hidden="true" />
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
    <div className="min-h-screen flex bg-transparent text-foreground">
      {/* Desktop collapsible glass sidebar */}
      <aside
        className={cn(
          "glass-bar hidden lg:flex flex-col shrink-0 border-y-0 border-l-0 rounded-none transition-[width] duration-200",
          collapsed ? "w-[64px]" : "w-[240px]"
        )}
      >
        <div className="flex h-[52px] items-center justify-between border-b border-white/40 px-3 dark:border-white/[0.06]">
          <Link
            href="/"
            className="flex items-center gap-2 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full btn-primary-glass text-primary-foreground">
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
            className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground hover:bg-white/55 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer dark:hover:bg-white/[0.08]"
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
          <div className="border-t border-white/40 p-3 text-[11px] text-muted-foreground dark:border-white/[0.06]">
            <div className="flex items-center justify-between">
              <span>Dataset v1.0.0</span>
              <span
                className="font-mono font-medium text-foreground tabular-nums"
                title="Shared state revision"
              >
                r{stateRevision}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between gap-2">
              <span>Powered by REWD-P</span>
              <span
                className="font-mono text-foreground truncate max-w-[110px]"
                title="Dataset scope"
              >
                {activeCityName}
              </span>
            </div>
          </div>
        ) : null}
      </aside>

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Floating top utility bar */}
        <header className="sticky top-0 z-30 flex h-[52px] items-center justify-between gap-3 border-b border-white/40 bg-[var(--glass-weak)] px-4 backdrop-blur-2xl sm:px-6 dark:border-white/[0.06]">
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
                <Drawer.Overlay className="fixed inset-0 z-40 bg-slate-900/25 backdrop-blur-sm" />
                <Drawer.Content className="glass-bar fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col rounded-none border-y-0 border-l-0 outline-none">
                  <Drawer.Title className="sr-only">Navigation Menu</Drawer.Title>
                  <div className="flex h-[52px] items-center gap-2 border-b border-white/40 px-4 dark:border-white/[0.06]">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full btn-primary-glass text-primary-foreground">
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
              <ChevronRight
                className="hidden h-3.5 w-3.5 shrink-0 text-muted-foreground/70 sm:inline-block"
                aria-hidden="true"
              />
              <span className="hidden sm:inline-block font-mono text-[11px] text-muted-foreground">
                {activeCityName}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="hidden sm:inline-flex h-8 items-center gap-2 rounded-full border border-white/55 bg-[var(--glass-weak)] px-3 text-xs text-muted-foreground backdrop-blur-xl hover:text-foreground hover:bg-[var(--glass-strong)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-white/[0.08]"
              aria-label="Open command menu"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Quick jump</span>
              <kbd className="rounded-full border border-white/55 bg-white/60 px-1.5 font-mono text-[10px] dark:border-white/[0.08] dark:bg-white/[0.06]">
                ⌘K
              </kbd>
            </button>

            <Link
              href="/agent"
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full"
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
          {header ?? (
            <div className="mb-6 flex flex-col gap-1 pb-4">
              <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-foreground">
                {title}
              </h1>
              {description ? (
                <p className="max-w-3xl text-[13px] leading-relaxed text-muted-foreground">
                  {description}
                </p>
              ) : null}
            </div>
          )}
          {children}
        </main>
      </div>

      <CommandPalette open={cmdOpen} onOpenChange={setCmdOpen} />
    </div>
  );
}
