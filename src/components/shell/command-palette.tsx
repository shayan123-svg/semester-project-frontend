"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Dialog } from "@base-ui/react/dialog";
import { Command } from "cmdk";
import {
  Activity,
  Cpu,
  Database,
  MapPin,
  Moon,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sun,
  Workflow,
} from "lucide-react";
import { toast } from "sonner";
import { REWDP_CITY_BASELINES } from "@/data/rewdp-reference";
import { useAguiStore } from "@/store/agui-store";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Application-wide command menu (⌘K / Ctrl+K) for route, city-state, and theme actions. */
export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const updateSharedStateLocal = useAguiStore((s) => s.updateSharedStateLocal);
  const resetSharedState = useAguiStore((s) => s.resetSharedState);

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  const runAction = (fn: () => void) => {
    fn();
    onOpenChange(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-900/20 backdrop-blur-[3px]" />
        <Dialog.Popup className="glass-pop fixed left-1/2 top-[18%] z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 overflow-hidden rounded-2xl text-popover-foreground outline-none">
          <Dialog.Title className="sr-only">Command Menu</Dialog.Title>
          <Dialog.Description className="sr-only">
            Navigate pages, switch shared-state city scope, or toggle appearance.
          </Dialog.Description>
          <Command label="Command Menu" className="flex flex-col">
            <div className="flex items-center gap-2 border-b border-white/40 px-3.5 py-2.5 dark:border-white/[0.06]">
              <Search className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
              <Command.Input
                autoFocus
                placeholder="Jump to route, city scope, or shared-state action..."
                className="w-full bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground outline-none"
              />
              <kbd className="rounded-[4px] border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                ESC
              </kbd>
            </div>

            <Command.List className="max-h-80 overflow-y-auto p-1.5">
              <Command.Empty className="py-6 text-center text-[13px] text-muted-foreground">
                No matching navigation or state command found.
              </Command.Empty>

              <Command.Group
                heading="Navigation"
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted-foreground"
              >
                <CommandItem
                  onSelect={() => runAction(() => router.push("/"))}
                  icon={<Activity className="h-3.5 w-3.5" aria-hidden="true" />}
                  label="Grid & Climate Overview"
                  hint="/"
                />
                <CommandItem
                  onSelect={() => runAction(() => router.push("/predict"))}
                  icon={<Cpu className="h-3.5 w-3.5" aria-hidden="true" />}
                  label="Live JS ML Predictor & Compiled Benchmarks"
                  hint="/predict"
                />
                <CommandItem
                  onSelect={() => runAction(() => router.push("/explorer"))}
                  icon={<Database className="h-3.5 w-3.5" aria-hidden="true" />}
                  label="REWD-P Dataset & Quality Audit"
                  hint="/explorer"
                />
                <CommandItem
                  onSelect={() => runAction(() => router.push("/agent"))}
                  icon={<Workflow className="h-3.5 w-3.5" aria-hidden="true" />}
                  label="AG-UI Shared-State Workbench"
                  hint="/agent"
                />
                <CommandItem
                  onSelect={() => runAction(() => router.push("/settings"))}
                  icon={<SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />}
                  label="Backend & Protocol Readiness"
                  hint="/settings"
                />
              </Command.Group>

              <Command.Group
                heading="Shared-State City Scope"
                className="mt-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted-foreground"
              >
                <CommandItem
                  onSelect={() =>
                    runAction(() => {
                      updateSharedStateLocal(
                        { selectedCity: "all" },
                        "Command palette"
                      );
                      toast.success("Shared state updated: All 6 Pakistani cities");
                    })
                  }
                  icon={<MapPin className="h-3.5 w-3.5" aria-hidden="true" />}
                  label="All 6 Cities (REWD-P Full Scope)"
                  hint="59 homes"
                />
                {REWDP_CITY_BASELINES.map((city) => (
                  <CommandItem
                    key={city.id}
                    onSelect={() =>
                      runAction(() => {
                        updateSharedStateLocal(
                          { selectedCity: city.id },
                          "Command palette"
                        );
                        toast.success(`Shared state city set to ${city.name}`);
                      })
                    }
                    icon={<MapPin className="h-3.5 w-3.5" aria-hidden="true" />}
                    label={`Focus City: ${city.name}`}
                    hint={`${city.households} homes`}
                  />
                ))}
              </Command.Group>

              <Command.Group
                heading="Workspace Actions"
                className="mt-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted-foreground"
              >
                <CommandItem
                  onSelect={() =>
                    runAction(() =>
                      setTheme(resolvedTheme === "dark" ? "light" : "dark")
                    )
                  }
                  icon={
                    resolvedTheme === "dark" ? (
                      <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                    )
                  }
                  label={
                    resolvedTheme === "dark"
                      ? "Switch to Light Glass Theme"
                      : "Switch to Dark Control Room Theme"
                  }
                />
                <CommandItem
                  onSelect={() =>
                    runAction(() => {
                      resetSharedState();
                      toast.success("AG-UI shared state reset to defaults");
                    })
                  }
                  icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                  label="Reset AG-UI Shared State"
                />
              </Command.Group>
            </Command.List>
          </Command>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function CommandItem({
  icon,
  label,
  hint,
  onSelect,
}: {
  icon: React.ReactNode;
  label: string;
  hint?: string;
  onSelect: () => void;
}) {
  return (
    <Command.Item
      onSelect={onSelect}
      className="flex cursor-pointer items-center justify-between gap-2 rounded-[6px] px-2.5 py-2 text-[13px] text-foreground aria-selected:bg-accent aria-selected:text-accent-foreground"
    >
      <span className="flex items-center gap-2.5 truncate">
        <span className="text-muted-foreground">{icon}</span>
        <span className="truncate">{label}</span>
      </span>
      {hint ? (
        <span className="font-mono text-[11px] text-muted-foreground shrink-0">
          {hint}
        </span>
      ) : null}
    </Command.Item>
  );
}
