"use client";

import * as React from "react";
import Link from "next/link";
import NumberFlow from "@number-flow/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  BarChart3,
  CloudSun,
  Cpu,
  Droplets,
  Home,
  RotateCcw,
  ShieldCheck,
  SquareArrowOutUpRight,
  Thermometer,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  REWDP_CITY_BASELINES,
  REWDP_DATASET_SUMMARY,
  type CityId,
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
import { SimpleSelect } from "@/components/ui/select";
import { GlassSegmented } from "@/components/ui/glass-segmented";
import { GeographySection } from "@/components/features/pakistan-map";

type ChartMetric = "tempMeanC" | "humidityMeanPct" | "windMeanKmh" | "totalPrecipMm";

const METRIC_OPTIONS: Array<{
  value: ChartMetric;
  label: string;
  unit: string;
  shortUnit: string;
  decimals: number;
}> = [
  { value: "tempMeanC", label: "Mean Temperature", unit: "°C", shortUnit: "°", decimals: 1 },
  {
    value: "humidityMeanPct",
    label: "Mean Relative Humidity",
    unit: "%",
    shortUnit: "%",
    decimals: 1,
  },
  { value: "windMeanKmh", label: "Mean Wind Speed", unit: "km/h", shortUnit: "", decimals: 1 },
  { value: "totalPrecipMm", label: "Total Precipitation", unit: "mm", shortUnit: "", decimals: 0 },
];

/** Main overview displaying REWD-P verified city baselines synchronized with AG-UI shared state. */
export function OverviewDashboard() {
  const [chartMetric, setChartMetric] = React.useState<ChartMetric>("tempMeanC");
  const selectedCity = useAguiStore((s) => s.sharedState.selectedCity);
  const aggregationGranularity = useAguiStore(
    (s) => s.sharedState.aggregationGranularity
  );
  const modelComparisonMode = useAguiStore(
    (s) => s.sharedState.modelComparisonMode
  );
  const endpointUrl = useAguiStore((s) => s.endpointUrl);
  const stateRevision = useAguiStore((s) => s.stateRevision);
  const updateSharedStateLocal = useAguiStore((s) => s.updateSharedStateLocal);

  const focusedCity =
    selectedCity === "all"
      ? null
      : REWDP_CITY_BASELINES.find((c) => c.id === selectedCity) ?? null;

  const activeMetricMeta =
    METRIC_OPTIONS.find((m) => m.value === chartMetric) ?? METRIC_OPTIONS[0];

  const householdCount = focusedCity
    ? focusedCity.households
    : REWDP_DATASET_SUMMARY.uniqueHouseholds;
  const weatherRecords = focusedCity
    ? focusedCity.weatherRecords
    : REWDP_DATASET_SUMMARY.totalWeatherRows;
  const displayTempMean = focusedCity
    ? focusedCity.tempMeanC
    : Number(
        (
          REWDP_CITY_BASELINES.reduce((acc, c) => acc + c.tempMeanC, 0) /
          REWDP_CITY_BASELINES.length
        ).toFixed(2)
      );
  const displayHumidityMean = focusedCity
    ? focusedCity.humidityMeanPct
    : Number(
        (
          REWDP_CITY_BASELINES.reduce((acc, c) => acc + c.humidityMeanPct, 0) /
          REWDP_CITY_BASELINES.length
        ).toFixed(2)
      );

  const handleCitySelect = (cityId: "all" | CityId) => {
    updateSharedStateLocal({ selectedCity: cityId }, "Overview city selector");
    const label =
      cityId === "all"
        ? "All 6 cities"
        : REWDP_CITY_BASELINES.find((c) => c.id === cityId)?.name ?? cityId;
    toast.success(`Shared state scope: ${label}`);
  };

  return (
    <div className="flex flex-col gap-5">
      {!endpointUrl ? (
        <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl border-emerald-400/35 bg-emerald-500/[0.06] px-4 py-3">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <Cpu className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[13px] font-semibold text-foreground">
                Client-Side JavaScript ML Inference Ready (No FastAPI Backend Needed)
              </p>
              <p className="text-xs text-muted-foreground">
                Compiled LightGBM ensembles & Ridge baseline weights run natively in the browser across 456,224 cleaned REWD-P records.
              </p>
            </div>
          </div>
          <Link href="/predict">
            <Button variant="primary" size="sm">
              Launch JS ML Predictor
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      ) : null}

      {/* Shared-state scope segmented control (sliding glass thumb) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <GlassSegmented
          ariaLabel="City shared-state scope"
          layoutId="city-scope-thumb"
          value={selectedCity}
          onChange={(next) => handleCitySelect(next as "all" | CityId)}
          options={[
            { value: "all", label: "All Cities (6)" },
            ...REWDP_CITY_BASELINES.map((city) => ({
              value: city.id,
              label: city.name,
              color: city.chartColorHex,
            })),
          ]}
        />

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <StatusBadge tone="primary">
            rev {stateRevision} · {aggregationGranularity}
          </StatusBadge>
          {selectedCity !== "all" ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleCitySelect("all")}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </Button>
          ) : null}
        </div>
      </div>

      {/* Dynamic KPI Strip (staggered spring entrance) */}
      <section
        aria-label="Telemetry summary metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <RiseIn delay={0}>
          <Card className="h-full">
            <CardContent className="pt-4">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-500/12 text-indigo-600 dark:text-indigo-400">
                  <Home className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Monitored Households
                </p>
              </div>
              <div className="mt-2.5 flex items-baseline justify-between gap-2">
                <NumberFlow
                  value={householdCount}
                  className="text-[28px] font-semibold tracking-tight tabular-nums text-foreground"
                />
                <span className="font-mono text-xs text-muted-foreground">
                  {focusedCity ? focusedCity.houseRange : "6 cities"}
                </span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {focusedCity
                  ? focusedCity.climateZone
                  : "SHA-256 deduplicated archive"}
              </p>
            </CardContent>
          </Card>
        </RiseIn>

        <RiseIn delay={1}>
          <Card className="h-full">
            <CardContent className="pt-4">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-500/14 text-amber-600 dark:text-amber-400">
                  <CloudSun className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Verified Hourly Weather Rows
                </p>
              </div>
              <div className="mt-2.5 flex items-baseline justify-between gap-2">
                <NumberFlow
                  value={weatherRecords}
                  className="text-[28px] font-semibold tracking-tight tabular-nums text-foreground"
                />
                <span className="font-mono text-xs text-muted-foreground">
                  17 mos
                </span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                2023-07-01 to 2024-11-30 (0 gaps)
              </p>
            </CardContent>
          </Card>
        </RiseIn>

        <RiseIn delay={2}>
          <Card className="h-full">
            <CardContent className="pt-4">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-rose-500/12 text-rose-600 dark:text-rose-400">
                  <Thermometer className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {focusedCity
                    ? `${focusedCity.name} Mean Temp`
                    : "6-City Mean Temp"}
                </p>
              </div>
              <div className="mt-2.5 flex items-baseline justify-between gap-2">
                <span className="text-[28px] font-semibold tracking-tight tabular-nums text-foreground">
                  <NumberFlow
                    value={displayTempMean}
                    format={{
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }}
                  />
                  <span className="ml-1 text-base font-normal text-muted-foreground">
                    °C
                  </span>
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {focusedCity
                    ? `[${focusedCity.tempMinC}, ${focusedCity.tempMaxC}]`
                    : "[-11.0, 48.0]"}
                </span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Observed range across weather station logs
              </p>
            </CardContent>
          </Card>
        </RiseIn>

        <RiseIn delay={3}>
          <Card className="h-full">
            <CardContent className="pt-4">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-sky-500/14 text-sky-600 dark:text-sky-400">
                  <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {focusedCity
                    ? `${focusedCity.name} Mean Demand`
                    : "Mean Humidity"}
                </p>
              </div>
              <div className="mt-2.5 flex items-baseline justify-between gap-2">
                {focusedCity ? (
                  focusedCity.meanUsageKw !== null ? (
                    <span className="text-[28px] font-semibold tracking-tight tabular-nums text-foreground">
                      <NumberFlow
                        value={focusedCity.meanUsageKw}
                        format={{
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        }}
                      />
                      <span className="ml-1 text-base font-normal text-muted-foreground">
                        kW
                      </span>
                    </span>
                  ) : (
                    <span className="text-xl font-semibold text-muted-foreground">
                      Pending API
                    </span>
                  )
                ) : (
                  <span className="text-[28px] font-semibold tracking-tight tabular-nums text-foreground">
                    <NumberFlow
                      value={displayHumidityMean}
                      format={{
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      }}
                    />
                    <span className="ml-1 text-base font-normal text-muted-foreground">
                      %
                    </span>
                  </span>
                )}
                <span className="truncate font-mono text-xs text-muted-foreground">
                  {modelComparisonMode}
                </span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {focusedCity
                  ? "Audit baseline; live ML forecast awaits backend"
                  : "30,021,087 valid 1-min energy rows cleaned"}
              </p>
            </CardContent>
          </Card>
        </RiseIn>
      </section>

      {/* Standout visual section: 6-city meteorological comparison + AG-UI Context */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <RiseIn delay={4} className="lg:col-span-8">
          <Card className="h-full">
            <CardHeader className="flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
                  <BarChart3 className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <CardTitle>6-City Meteorological Comparison (REWD-P)</CardTitle>
                  <CardDescription>
                    Click a bar or city segment above to synchronize `selectedCity`
                    across the AG-UI shared state.
                  </CardDescription>
                </div>
              </div>
              <SimpleSelect
                ariaLabel="Select meteorological comparison metric"
                value={chartMetric}
                onValueChange={(next) => setChartMetric(next as ChartMetric)}
                className="shrink-0 whitespace-nowrap"
                options={METRIC_OPTIONS.map((m) => ({
                  value: m.value,
                  label: `${m.label} (${m.unit})`,
                }))}
              />
            </CardHeader>
            <CardContent>
              <div className="h-[285px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={REWDP_CITY_BASELINES}
                    margin={{ top: 24, right: 12, left: 0, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="rgba(15, 23, 42, 0.08)"
                    />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                      axisLine={{ stroke: "rgba(15, 23, 42, 0.1)" }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      width={44}
                    />
                    <RechartsTooltip
                      cursor={{ fill: "var(--muted)", opacity: 0.45 }}
                      contentStyle={{
                        backgroundColor: "var(--popover)",
                        border: "1px solid var(--glass-border)",
                        borderRadius: "12px",
                        fontSize: "12px",
                        color: "var(--popover-foreground)",
                        backdropFilter: "blur(16px)",
                      }}
                      formatter={(val) => [
                        `${val} ${activeMetricMeta.unit}`,
                        activeMetricMeta.label,
                      ]}
                    />
                    <Bar
                      dataKey={chartMetric}
                      radius={[8, 8, 2, 2]}
                      isAnimationActive={false}
                      onClick={(entry) => {
                        const id = entry?.payload?.id as CityId | undefined;
                        if (id) handleCitySelect(id);
                      }}
                      className="cursor-pointer"
                    >
                      <LabelList
                        dataKey={chartMetric}
                        position="top"
                        formatter={(val) => {
                          const num = typeof val === "number" ? val : Number(val);
                          if (Number.isNaN(num)) return "";
                          return `${num.toFixed(activeMetricMeta.decimals)}${activeMetricMeta.shortUnit}`;
                        }}
                        style={{
                          fill: "var(--foreground)",
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      />
                      {REWDP_CITY_BASELINES.map((city) => {
                        const dimmed =
                          selectedCity !== "all" && selectedCity !== city.id;
                        return (
                          <Cell
                            key={city.id}
                            fill={city.chartColorHex}
                            fillOpacity={dimmed ? 0.28 : 0.92}
                          />
                        );
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </RiseIn>

        {/* Quiet supporting panel: Shared-state readout & next actions */}
        <RiseIn delay={5} className="lg:col-span-4">
          <Card className="h-full">
            <CardHeader>
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
                  <Zap className="h-4 w-4" aria-hidden="true" />
                </span>
                <CardTitle>Active AG-UI Context</CardTitle>
              </div>
              <CardDescription>
                Frontend state transmitted to the backend agent on every turn.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3.5">
              <div className="glass-inset rounded-2xl p-3.5 font-mono text-xs leading-relaxed">
                <div className="flex justify-between py-0.5">
                  <span className="text-muted-foreground">selectedCity</span>
                  <span className="font-semibold text-foreground">
                    {selectedCity}
                  </span>
                </div>
                <div className="flex justify-between py-0.5">
                  <span className="text-muted-foreground">granularity</span>
                  <span className="font-semibold text-foreground">
                    {aggregationGranularity}
                  </span>
                </div>
                <div className="flex justify-between py-0.5">
                  <span className="text-muted-foreground">modelMode</span>
                  <span className="font-semibold text-foreground">
                    {modelComparisonMode}
                  </span>
                </div>
                <div className="flex justify-between py-0.5">
                  <span className="text-muted-foreground">revision</span>
                  <span className="font-semibold text-foreground">
                    r{stateRevision}
                  </span>
                </div>
              </div>

              {focusedCity ? (
                <div className="glass-inset rounded-2xl p-3 text-xs">
                  <p className="font-semibold text-foreground">
                    {focusedCity.name} Audit Note
                  </p>
                  <p className="mt-1 leading-relaxed text-muted-foreground">
                    {focusedCity.qualityNotes}
                  </p>
                </div>
              ) : (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Select any city bar or pill to narrow the AG-UI context, or open
                  the Workbench to inspect live JSON Patch diffs.
                </p>
              )}

              <div className="mt-auto flex flex-col gap-2 pt-1">
                <Link href="/predict" className="w-full">
                  <Button variant="primary" className="w-full">
                    <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
                    Open JS ML Predictor
                  </Button>
                </Link>
                <Link href="/agent" className="w-full">
                  <Button variant="outline" className="w-full">
                    <SquareArrowOutUpRight
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    />
                    Open AG-UI Workbench
                  </Button>
                </Link>
                <Link href="/explorer" className="w-full">
                  <Button variant="outline" className="w-full">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Inspect Dataset Audit
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </RiseIn>
      </div>

      {/* Geographic reference: stylized Pakistan map + 6-city climate & demand profiles */}
      <GeographySection />
    </div>
  );
}

/** Spring entrance wrapper used to stagger panel reveals. */
function RiseIn({
  delay = 0,
  className,
  children,
}: {
  delay?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 26,
        delay: 0.05 * delay,
      }}
    >
      {children}
    </motion.div>
  );
}
