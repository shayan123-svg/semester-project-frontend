"use client";

import * as React from "react";
import { Drawer } from "vaul";
import { motion } from "motion/react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { toast } from "sonner";
import {
  REWDP_CITY_BASELINES,
  type CityBaseline,
} from "@/data/rewdp-reference";
import { useAguiStore } from "@/store/agui-store";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/state-views";
import { ZoneIcon } from "@/components/features/pakistan-map";

/** Searchable REWD-P city & data-quality inventory with Vaul detail drawer. */
export function DatasetExplorer() {
  const [query, setQuery] = React.useState("");
  const [inspectedCity, setInspectedCity] = React.useState<CityBaseline | null>(
    null
  );

  const selectedCity = useAguiStore((s) => s.sharedState.selectedCity);
  const updateSharedStateLocal = useAguiStore((s) => s.updateSharedStateLocal);

  const filteredCities = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return REWDP_CITY_BASELINES.filter((city) => {
      const matchesScope = selectedCity === "all" || city.id === selectedCity;
      if (!matchesScope) return false;
      if (!q) return true;
      return (
        city.name.toLowerCase().includes(q) ||
        city.climateZone.toLowerCase().includes(q) ||
        city.qualityNotes.toLowerCase().includes(q) ||
        city.houseRange.toLowerCase().includes(q)
      );
    });
  }, [query, selectedCity]);

  const clearFilters = () => {
    setQuery("");
    updateSharedStateLocal({ selectedCity: "all" }, "Dataset explorer reset");
  };

  return (
    <div className="flex flex-col gap-5">
      <Card>
        <CardHeader className="flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>City Weather & Household Energy Audit Table</CardTitle>
            <CardDescription>
              59 unique households across 6 cities (`30,021,087` cleaned 1-min rows,
              `74,736` hourly weather rows). Click any row to inspect details.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter city, climate, or anomaly..."
                aria-label="Filter REWD-P dataset audit rows"
                className="h-9 w-60 rounded-full border border-white/55 bg-[var(--glass-weak)] pl-8 pr-3 text-[13px] text-foreground placeholder:text-muted-foreground backdrop-blur-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-white/[0.08]"
              />
            </div>
            {selectedCity !== "all" || query ? (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </Button>
            ) : null}
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {filteredCities.length === 0 ? (
            <div className="p-5">
              <EmptyState
                title="No matching REWD-P records"
                description="Your current search query or shared-state city filter excluded all 6 cities."
                action={
                  <Button variant="outline" size="sm" onClick={clearFilters}>
                    Clear Search & City Scope
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-border bg-muted/60 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    <th className="px-4 py-2.5">City</th>
                    <th className="px-4 py-2.5">Households</th>
                    <th className="px-4 py-2.5">Temp Mean / Range</th>
                    <th className="px-4 py-2.5">Mean Usage (kW)</th>
                    <th className="px-4 py-2.5">Audit Status</th>
                    <th className="px-4 py-2.5 text-right">Inspect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredCities.map((city, index) => {
                    const isFocused = selectedCity === city.id;
                    return (
                      <motion.tr
                        key={city.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.25,
                          delay: Math.min(index * 0.05, 0.3),
                          ease: "easeOut",
                        }}
                        onClick={() => setInspectedCity(city)}
                        className={`cursor-pointer transition-colors hover:bg-white/50 dark:hover:bg-white/[0.05] ${
                          isFocused ? "bg-primary/[0.06]" : ""
                        }`}
                      >
                        <td className="px-4 py-3 font-medium text-foreground">
                          <div className="flex items-center gap-2.5">
                            <span
                              aria-hidden="true"
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                              style={{
                                backgroundColor: `${city.chartColorHex}1f`,
                                color: city.chartColorHex,
                              }}
                            >
                              <ZoneIcon cityId={city.id} className="h-4 w-4" />
                            </span>
                            <div>
                              <p className="font-semibold">{city.name}</p>
                              <p className="text-xs font-normal text-muted-foreground">
                                {city.climateZone}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs tabular-nums">
                          <span className="font-medium text-foreground">
                            {city.households}
                          </span>{" "}
                          <span className="text-muted-foreground">
                            ({city.houseRange})
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs tabular-nums">
                          <span className="font-medium text-foreground">
                            {city.tempMeanC.toFixed(2)}°C
                          </span>{" "}
                          <span className="text-muted-foreground">
                            [{city.tempMinC}, {city.tempMaxC}]
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs tabular-nums">
                          {city.meanUsageKw !== null ? (
                            <span className="font-medium text-foreground">
                              {city.meanUsageKw.toFixed(2)} kW
                            </span>
                          ) : (
                            <span className="text-muted-foreground">
                              Pending live API
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge tone="warning">Anomaly Notes</StatusBadge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setInspectedCity(city);
                            }}
                          >
                            Details
                          </Button>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Vaul contextual inspector drawer */}
      <Drawer.Root
        open={Boolean(inspectedCity)}
        onOpenChange={(open) => {
          if (!open) setInspectedCity(null);
        }}
      >
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 z-40 bg-slate-900/25 backdrop-blur-sm" />
          <Drawer.Content className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-2xl rounded-t-[24px] border border-white/60 bg-white/80 p-6 text-card-foreground shadow-[0_-16px_48px_-12px_rgba(15,23,42,0.25)] outline-none backdrop-blur-2xl dark:border-white/10 dark:bg-[#151a1e]/85">
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-slate-900/15 dark:bg-white/20" />
            {inspectedCity ? (
              <div className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Drawer.Title className="flex items-center gap-2 text-lg font-semibold text-foreground">
                      <span
                        aria-hidden="true"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                        style={{
                          backgroundColor: `${inspectedCity.chartColorHex}1f`,
                          color: inspectedCity.chartColorHex,
                        }}
                      >
                        <ZoneIcon cityId={inspectedCity.id} className="h-4 w-4" />
                      </span>
                      {inspectedCity.name} — Dataset & Anomaly Profile
                    </Drawer.Title>
                    <Drawer.Description className="text-[13px] text-muted-foreground">
                      {inspectedCity.climateZone} · {inspectedCity.houseRange}
                    </Drawer.Description>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Close drawer"
                    onClick={() => setInspectedCity(null)}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <MetricMini label="Weather Rows" value={`${inspectedCity.weatherRecords.toLocaleString()}`} />
                  <MetricMini label="Humidity Mean" value={`${inspectedCity.humidityMeanPct}%`} />
                  <MetricMini label="Wind Mean" value={`${inspectedCity.windMeanKmh} km/h`} />
                  <MetricMini label="Peak Solar" value={`${inspectedCity.maxSolarWm2} W/m²`} />
                </div>

                <div className="glass-inset rounded-xl p-3.5 text-[13px]">
                  <p className="font-semibold text-foreground">
                    Verified Audit & Data-Quality Findings
                  </p>
                  <p className="mt-1 leading-relaxed text-muted-foreground">
                    {inspectedCity.qualityNotes}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  <Button
                    variant="outline"
                    onClick={() => setInspectedCity(null)}
                  >
                    Close
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => {
                      updateSharedStateLocal(
                        { selectedCity: inspectedCity.id },
                        "Dataset drawer"
                      );
                      toast.success(
                        `AG-UI shared state focused on ${inspectedCity.name}`
                      );
                      setInspectedCity(null);
                    }}
                  >
                    Focus in AG-UI Shared State
                  </Button>
                </div>
              </div>
            ) : null}
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </div>
  );
}

function MetricMini({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass-inset rounded-xl p-2.5">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-foreground">
        {value}
      </p>
    </div>
  );
}
