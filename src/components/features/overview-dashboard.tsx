"use client";

import * as React from "react";
import Link from "next/link";
import NumberFlow from "@number-flow/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowUpRight, RotateCcw } from "lucide-react";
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
import { ErrorBanner } from "@/components/ui/state-views";
import { GeographySection } from "@/components/features/pakistan-map";

type ChartMetric = "tempMeanC" | "humidityMeanPct" | "windMeanKmh" | "totalPrecipMm";

const METRIC_OPTIONS: Array<{ value: ChartMetric; label: string; unit: string }> = [
  { value: "tempMeanC", label: "Mean Temperature", unit: "°C" },
  { value: "humidityMeanPct", label: "Mean Relative Humidity", unit: "%" },
  { value: "windMeanKmh", label: "Mean Wind Speed", unit: "km/h" },
  { value: "totalPrecipMm", label: "Total Precipitation", unit: "mm" },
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
    <div className="flex flex-col gap-6">
      {!endpointUrl ? (
        <ErrorBanner
          tone="warning"
          title="Backend & ML Inference Endpoint Pending (../backend/)"
          message="Displaying verified REWD-P audit baselines from Ml-part. Live weather–energy forecasts and AG-UI streaming activate once ../backend/ exposes an AG-UI endpoint."
          action={
            <Link href="/settings">
              <Button variant="outline" size="sm">
                Configure Endpoint
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </Link>
          }
        />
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
      <section aria-label="Telemetry summary metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <RiseIn delay={0}>
        <Card>
          <CardContent className="pt-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Monitored Households
            </p>
            <div className="mt-1.5 flex items-baseline justify-between">
              <NumberFlow
                value={householdCount}
                className="text-3xl font-semibold tracking-tight tabular-nums text-foreground"
              />
              <span className="font-mono text-xs text-muted-foreground">
                {focusedCity ? focusedCity.houseRange : "6 cities"}
              </span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {focusedCity ? focusedCity.climateZone : "SHA-256 deduplicated archive"}
            </p>
          </CardContent>
        </Card>
        </RiseIn>

        <RiseIn delay={1}>
        <Card>
          <CardContent className="pt-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Verified Hourly Weather Rows
            </p>
            <div className="mt-1.5 flex items-baseline justify-between">
              <NumberFlow
                value={weatherRecords}
                className="text-3xl font-semibold tracking-tight tabular-nums text-foreground"
              />
              <span className="font-mono text-xs text-muted-foreground">17 mos</span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              2023-07-01 to 2024-11-30 (0 gaps)
            </p>
          </CardContent>
        </Card>
        </RiseIn>

        <RiseIn delay={2}>
        <Card>
          <CardContent className="pt-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              {focusedCity ? `${focusedCity.name} Mean Temp` : "6-City Mean Temp"}
            </p>
            <div className="mt-1.5 flex items-baseline justify-between">
              <span className="text-3xl font-semibold tracking-tight tabular-nums text-foreground">
                <NumberFlow
                  value={displayTempMean}
                  format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
                />
                <span className="ml-1 text-base font-normal text-muted-foreground">°C</span>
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
        <Card>
          <CardContent className="pt-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              {focusedCity ? `${focusedCity.name} Mean Demand` : "Mean Humidity"}
            </p>
            <div className="mt-1.5 flex items-baseline justify-between">
              {focusedCity ? (
                focusedCity.meanUsageKw !== null ? (
                  <span className="text-3xl font-semibold tracking-tight tabular-nums text-foreground">
                    <NumberFlow
                      value={focusedCity.meanUsageKw}
                      format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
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
                <span className="text-3xl font-semibold tracking-tight tabular-nums text-foreground">
                  <NumberFlow
                    value={displayHumidityMean}
                    format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
                  />
                  <span className="ml-1 text-base font-normal text-muted-foreground">%</span>
                </span>
              )}
              <span className="font-mono text-xs text-muted-foreground">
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

      {/* Standout visual section: 6-city meteorological comparison */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <RiseIn delay={4} className="lg:col-span-2">
        <Card className="lg:col-span-2 h-full">
          <CardHeader className="flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>6-City Meteorological Comparison (REWD-P)</CardTitle>
              <CardDescription>
                Click a bar or city segment above to synchronize `selectedCity` across the
                AG-UI shared state.
              </CardDescription>
            </div>
            <SimpleSelect
              ariaLabel="Select meteorological comparison metric"
              value={chartMetric}
              onValueChange={(next) => setChartMetric(next as ChartMetric)}
              options={METRIC_OPTIONS.map((m) => ({
                value: m.value,
                label: `${m.label} (${m.unit})`,
              }))}
            />
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={REWDP_CITY_BASELINES}
                  margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="var(--border)"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                    axisLine={{ stroke: "var(--border)" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={48}
                  />
                  <RechartsTooltip
                    cursor={{ fill: "var(--muted)", opacity: 0.45 }}
                    contentStyle={{
                      backgroundColor: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: "6px",
                      fontSize: "12px",
                      color: "var(--popover-foreground)",
                    }}
                    formatter={(val) => [
                      `${val} ${activeMetricMeta.unit}`,
                      activeMetricMeta.label,
                    ]}
                  />
                  <Bar
                    dataKey={chartMetric}
                    radius={[6, 6, 0, 0]}
                    onClick={(entry) => {
                      const id = entry?.payload?.id as CityId | undefined;
                      if (id) handleCitySelect(id);
                    }}
                    className="cursor-pointer"
                  >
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
        <RiseIn delay={5} className="h-full">
        <Card className="h-full">
          <CardHeader>
            <CardTitle>Active AG-UI Context</CardTitle>
            <CardDescription>
              Frontend state transmitted to the backend agent on every turn.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="glass-inset rounded-xl p-3 font-mono text-xs leading-relaxed">
              <div className="flex justify-between py-0.5">
                <span className="text-muted-foreground">selectedCity</span>
                <span className="font-medium text-foreground">{selectedCity}</span>
              </div>
              <div className="flex justify-between py-0.5">
                <span className="text-muted-foreground">granularity</span>
                <span className="font-medium text-foreground">
                  {aggregationGranularity}
                </span>
              </div>
              <div className="flex justify-between py-0.5">
                <span className="text-muted-foreground">modelMode</span>
                <span className="font-medium text-foreground">
                  {modelComparisonMode}
                </span>
              </div>
              <div className="flex justify-between py-0.5">
                <span className="text-muted-foreground">revision</span>
                <span className="font-medium text-foreground">r{stateRevision}</span>
              </div>
            </div>

            {focusedCity ? (
              <div className="glass-inset rounded-xl p-3 text-xs">
                <p className="font-semibold text-foreground">
                  {focusedCity.name} Audit Note
                </p>
                <p className="mt-1 leading-relaxed text-muted-foreground">
                  {focusedCity.qualityNotes}
                </p>
              </div>
            ) : (
              <p className="text-xs leading-relaxed text-muted-foreground">
                Select any city bar or pill to narrow the AG-UI context, or open the
                Workbench to inspect live JSON Patch deltas.
              </p>
            )}

            <div className="mt-1 flex flex-col gap-2">
              <Link href="/agent" className="w-full">
                <Button variant="primary" className="w-full">
                  Open AG-UI Workbench
                </Button>
              </Link>
              <Link href="/explorer" className="w-full">
                <Button variant="outline" className="w-full">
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
