"use client";

import * as React from "react";
import NumberFlow from "@number-flow/react";
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  Award,
  CheckCircle2,
  Cpu,
  Flame,
  Gauge,
  Home,
  Snowflake,
  Sparkles,
  Sun,
  TrendingDown,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  COMPILED_ML_RESULTS,
  HOUSEHOLDS_CATALOG,
} from "@/data/compiled-results";
import { REWDP_CITY_BASELINES, type CityId } from "@/data/rewdp-reference";
import type { HouseholdProfile, PredictionInputs } from "@/lib/ml/features";
import {
  loadCompiledLGBM,
  predictBoth,
  simulate24HourCurve,
  type CompiledLGBMModel,
  type ModelTrack,
} from "@/lib/ml/predictor";
import { useAguiStore } from "@/store/agui-store";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { GlassSegmented } from "@/components/ui/glass-segmented";
import { SimpleSelect } from "@/components/ui/select";
import { ErrorBanner, LoadingState } from "@/components/ui/state-views";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ScenarioPreset {
  id: string;
  label: string;
  city: CityId;
  temperature: number;
  humidity: number;
  windSpeed: number;
  solarRadiation: number;
  pressure: number;
  hour: number;
  month: number;
  isWeekend: boolean;
  lag1h?: number;
  lag24h?: number;
}

const PRESETS: ScenarioPreset[] = [
  {
    id: "lahore-heatwave",
    label: "Lahore 44°C Heatwave (3 PM)",
    city: "lahore",
    temperature: 44.0,
    humidity: 34,
    windSpeed: 6.0,
    solarRadiation: 840,
    pressure: 998,
    hour: 15,
    month: 6,
    isWeekend: false,
    lag1h: 3.4,
    lag24h: 3.1,
  },
  {
    id: "karachi-evening",
    label: "Karachi Humid Evening (8 PM)",
    city: "karachi",
    temperature: 34.5,
    humidity: 72,
    windSpeed: 18.0,
    solarRadiation: 0,
    pressure: 1004,
    hour: 20,
    month: 7,
    isWeekend: false,
    lag1h: 1.9,
    lag24h: 1.75,
  },
  {
    id: "skardu-winter",
    label: "Skardu -6°C Winter Night (7 PM)",
    city: "skardu",
    temperature: -6.0,
    humidity: 68,
    windSpeed: 2.5,
    solarRadiation: 0,
    pressure: 1020,
    hour: 19,
    month: 1,
    isWeekend: true,
    lag1h: 1.35,
    lag24h: 1.2,
  },
  {
    id: "islamabad-spring",
    label: "Islamabad Mild Spring (10 AM)",
    city: "islamabad",
    temperature: 22.0,
    humidity: 52,
    windSpeed: 8.0,
    solarRadiation: 610,
    pressure: 1013,
    hour: 10,
    month: 4,
    isWeekend: false,
    lag1h: 0.45,
    lag24h: 0.48,
  },
];

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** Pure client-side JS ML Predictor & Compiled Benchmark Explorer (zero FastAPI backend). */
export function MlPredictorWorkbench() {
  const sharedCity = useAguiStore((s) => s.sharedState.selectedCity);
  const updateSharedStateLocal = useAguiStore((s) => s.updateSharedStateLocal);

  const initialCity: CityId = sharedCity === "all" ? "lahore" : sharedCity;
  const [city, setCity] = React.useState<CityId>(initialCity);
  const cityHouses = React.useMemo(
    () => HOUSEHOLDS_CATALOG.filter((h) => h.city === city),
    [city]
  );

  const [houseId, setHouseId] = React.useState<string>(
    () =>
      HOUSEHOLDS_CATALOG.find((h) => h.city === initialCity)?.houseId ??
      HOUSEHOLDS_CATALOG[0].houseId
  );

  const baseHouse = React.useMemo<HouseholdProfile>(() => {
    return (
      cityHouses.find((h) => h.houseId === houseId) ??
      cityHouses[0] ??
      HOUSEHOLDS_CATALOG[0]
    );
  }, [cityHouses, houseId]);

  // Optional building overrides (null falls back to selected household's metadata)
  const [acOverride, setAcOverride] = React.useState<number | null>(null);
  const [heaterOverride, setHeaterOverride] = React.useState<number | null>(null);
  const [peopleOverride, setPeopleOverride] = React.useState<number | null>(null);

  const airConditioners = acOverride ?? baseHouse.airConditioners;
  const electricHeaters = heaterOverride ?? baseHouse.electricHeaters;
  const people = peopleOverride ?? baseHouse.people;

  // Model Track & Weather/Time controls
  const [track, setTrack] = React.useState<ModelTrack>("track_a");
  const [temperature, setTemperature] = React.useState<number>(36.0);
  const [humidity, setHumidity] = React.useState<number>(52);
  const [windSpeed, setWindSpeed] = React.useState<number>(7.5);
  const [solarRadiation, setSolarRadiation] = React.useState<number>(680);
  const [pressure, setPressure] = React.useState<number>(1005);
  const [hour, setHour] = React.useState<number>(15);
  const [month, setMonth] = React.useState<number>(6);
  const [isWeekend, setIsWeekend] = React.useState<boolean>(false);

  // Track B past demand lags
  const [lag1h, setLag1h] = React.useState<number>(1.25);
  const [lag24h, setLag24h] = React.useState<number>(1.1);

  // Compiled LightGBM model loader (cached in browser)
  const [loadedModels, setLoadedModels] = React.useState<
    Partial<Record<ModelTrack, CompiledLGBMModel>>
  >({});
  const [modelError, setModelError] = React.useState<string | null>(null);
  const lgbmModel = loadedModels[track] ?? null;
  const modelLoading = !lgbmModel && !modelError;

  // Compiled results table filters
  const [benchmarkSplit, setBenchmarkSplit] = React.useState<
    "N-Sample (118k)" | "Chronological (456k)"
  >("N-Sample (118k)");
  const [benchmarkTrack, setBenchmarkTrack] = React.useState<
    "all" | "Track A (Weather+Context)" | "Track B (+Demand Lags)"
  >("all");

  React.useEffect(() => {
    if (loadedModels[track]) return;
    let active = true;
    loadCompiledLGBM(track)
      .then((m) => {
        if (active) {
          setLoadedModels((prev) => ({ ...prev, [track]: m }));
          setModelError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setModelError(
            err instanceof Error ? err.message : "Failed to load compiled model"
          );
        }
      });
    return () => {
      active = false;
    };
  }, [track, loadedModels]);

  const resetHouseOverrides = () => {
    setAcOverride(null);
    setHeaterOverride(null);
    setPeopleOverride(null);
  };

  const handleCityChange = (nextCity: CityId) => {
    setCity(nextCity);
    resetHouseOverrides();
    const firstHouse = HOUSEHOLDS_CATALOG.find((h) => h.city === nextCity);
    if (firstHouse) {
      setHouseId(firstHouse.houseId);
      setLag1h(Number(firstHouse.meanUsageKw.toFixed(2)));
      setLag24h(Number(firstHouse.meanUsageKw.toFixed(2)));
    }
    const cityStat = COMPILED_ML_RESULTS.citySummary.find((c) => c.city === nextCity);
    if (cityStat) {
      setPressure(Math.round(cityStat.mean_pressure_hpa));
    }
    updateSharedStateLocal({ selectedCity: nextCity }, "JS ML Predictor city");
  };

  const applyPreset = (p: ScenarioPreset) => {
    setCity(p.city);
    resetHouseOverrides();
    const firstHouse =
      HOUSEHOLDS_CATALOG.find((h) => h.city === p.city && h.airConditioners >= 1) ??
      HOUSEHOLDS_CATALOG.find((h) => h.city === p.city);
    if (firstHouse) setHouseId(firstHouse.houseId);
    setTemperature(p.temperature);
    setHumidity(p.humidity);
    setWindSpeed(p.windSpeed);
    setSolarRadiation(p.solarRadiation);
    setPressure(p.pressure);
    setHour(p.hour);
    setMonth(p.month);
    setIsWeekend(p.isWeekend);
    if (p.lag1h !== undefined) setLag1h(p.lag1h);
    if (p.lag24h !== undefined) setLag24h(p.lag24h);
    updateSharedStateLocal({ selectedCity: p.city }, "Predictor scenario preset");
    toast.success(`Loaded preset: ${p.label}`);
  };

  const activeHouse: HouseholdProfile = React.useMemo(
    () => ({
      ...baseHouse,
      airConditioners,
      electricHeaters,
      people,
    }),
    [baseHouse, airConditioners, electricHeaters, people]
  );

  const predictionInput: PredictionInputs = React.useMemo(() => {
    const dewApprox = Number((temperature - (100 - humidity) / 5).toFixed(1));
    return {
      city,
      household: activeHouse,
      temperature,
      humidity,
      dew: Math.min(dewApprox, temperature),
      precipitation: 0,
      windSpeed,
      windDirection: 180,
      pressure,
      solarRadiation,
      solarEnergy: Number((solarRadiation * 0.0036).toFixed(3)),
      uvIndex: Math.min(11, Math.round(solarRadiation / 100)),
      hour,
      month,
      dayOfWeek: isWeekend ? 6 : 2,
      tempRollMean3h: temperature,
      tempRollMean24h: temperature - 1.5,
      humRollMean24h: humidity,
      tempDiff1h: 0.4,
      tempDiff24h: 0.8,
      usageLag1h: lag1h,
      usageLag2h: (lag1h + lag24h) / 2,
      usageLag3h: lag24h,
      usageLag24h: lag24h,
      usageLag48h: lag24h,
      usageLag168h: activeHouse.meanUsageKw,
      usageRollMean24h: (lag1h + lag24h) / 2,
      usageRollStd24h: Math.max(Math.abs(lag1h - lag24h) * 0.5, 0.15),
      usageRollMean168h: activeHouse.meanUsageKw,
    };
  }, [
    city,
    activeHouse,
    temperature,
    humidity,
    windSpeed,
    pressure,
    solarRadiation,
    hour,
    month,
    isWeekend,
    lag1h,
    lag24h,
  ]);

  const prediction = React.useMemo(() => {
    if (!lgbmModel) return null;
    return predictBoth(track, predictionInput, lgbmModel);
  }, [track, predictionInput, lgbmModel]);

  const curve24h = React.useMemo(() => {
    if (!lgbmModel) return [];
    return simulate24HourCurve(track, predictionInput, lgbmModel);
  }, [track, predictionInput, lgbmModel]);

  const filteredBenchmarks = React.useMemo(() => {
    return COMPILED_ML_RESULTS.modelComparison.filter((row) => {
      if (row.Split !== benchmarkSplit) return false;
      if (benchmarkTrack !== "all" && row.Track !== benchmarkTrack) return false;
      return true;
    });
  }, [benchmarkSplit, benchmarkTrack]);

  const cityBenchmarkChart = React.useMemo(() => {
    const rows = COMPILED_ML_RESULTS.cityMetrics.filter(
      (r) =>
        r.Split === "N-Sample (118k)" && r.Model === "Stacked Ensemble (NNLS)"
    );
    return REWDP_CITY_BASELINES.map((c) => {
      const a = rows.find((r) => r.City === c.id && r.Track.startsWith("Track A"));
      const b = rows.find((r) => r.City === c.id && r.Track.startsWith("Track B"));
      return {
        name: c.name,
        trackAMae: a ? Number(a.MAE.toFixed(3)) : 0,
        trackBMae: b ? Number(b.MAE.toFixed(3)) : 0,
        trackAR2: a ? Number((a.R2 * 100).toFixed(1)) : 0,
        trackBR2: b ? Number((b.R2 * 100).toFixed(1)) : 0,
      };
    });
  }, []);

  const topFeaturesTrackA = React.useMemo(
    () =>
      COMPILED_ML_RESULTS.featureImportance
        .filter((f) => f.Track === "Track A (Weather+Context)")
        .slice(0, 10)
        .map((f) => ({
          feature: f.Feature,
          sharePct: Number((f.Mean_Share * 100).toFixed(2)),
        })),
    []
  );

  const { audit } = COMPILED_ML_RESULTS;

  return (
    <div className="flex flex-col gap-5">
      {/* Status Banner: Pure Client-Side JS ML Inference */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <Cpu className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[13px] font-semibold text-foreground">
              Client-Side JavaScript ML Inference Active (No FastAPI Backend Needed)
            </p>
            <p className="text-xs text-muted-foreground">
              Compiled LightGBM tree ensembles & Ridge baseline weights run directly in your browser with exact parity to `Ml-part` Python outputs.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge tone="success">
            <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" />
            {lgbmModel ? `${lgbmModel.trees.length} Trees Loaded` : "Loading Model..."}
          </StatusBadge>
          <StatusBadge tone="info">456,224 Clean Rows</StatusBadge>
        </div>
      </div>

      <Tabs defaultValue="predictor">
        <TabsList>
          <TabsTrigger value="predictor">
            <Sparkles className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            Live JS Predictor
          </TabsTrigger>
          <TabsTrigger value="benchmarks">
            <Award className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            Compiled Benchmarks & Audit
          </TabsTrigger>
        </TabsList>

        {/* ==================== TAB 1: LIVE JS PREDICTOR ==================== */}
        <TabsContent value="predictor" className="mt-4 flex flex-col gap-5">
          {/* Top Controls: Track Switcher + Presets */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <GlassSegmented
              ariaLabel="Prediction model track"
              layoutId="ml-track-thumb"
              value={track}
              onChange={(next) => setTrack(next as ModelTrack)}
              options={[
                {
                  value: "track_a",
                  label: "Track A · Weather + House Context (R² 0.65)",
                },
                {
                  value: "track_b",
                  label: "Track B · + Past Demand Lags (R² 0.77)",
                },
              ]}
            />

            <div className="flex flex-wrap items-center gap-1.5">
              {PRESETS.map((p) => (
                <Button
                  key={p.id}
                  variant="outline"
                  size="sm"
                  onClick={() => applyPreset(p)}
                >
                  {p.label}
                </Button>
              ))}
            </div>
          </div>

          {modelError ? (
            <ErrorBanner
              tone="danger"
              title="Failed to load compiled browser model"
              message={modelError}
            />
          ) : null}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left Column: Inputs (5 cols) */}
            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Home className="h-4 w-4 text-primary" aria-hidden="true" />
                  Household & Weather Parameters
                </CardTitle>
                <CardDescription>
                  Select any of the 59 real REWD-P households and tune climate conditions.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      City
                    </label>
                    <SimpleSelect
                      ariaLabel="Select city"
                      value={city}
                      onValueChange={(v) => handleCityChange(v as CityId)}
                      options={REWDP_CITY_BASELINES.map((c) => ({
                        value: c.id,
                        label: `${c.name} (${c.households})`,
                      }))}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Household ID
                    </label>
                    <SimpleSelect
                      ariaLabel="Select household"
                      value={baseHouse.houseId}
                      onValueChange={(v) => {
                        setHouseId(v);
                        resetHouseOverrides();
                        const found = cityHouses.find((h) => h.houseId === v);
                        if (found) {
                          setLag1h(Number(found.meanUsageKw.toFixed(2)));
                          setLag24h(Number(found.meanUsageKw.toFixed(2)));
                        }
                      }}
                      options={cityHouses.map((h) => ({
                        value: h.houseId,
                        label: `${h.houseId} · ${h.airConditioners} AC · μ ${h.meanUsageKw.toFixed(2)} kW`,
                      }))}
                    />
                  </div>
                </div>

                {/* Real Household Metadata Summary Strip */}
                <div className="glass-inset grid grid-cols-3 gap-2 rounded-xl p-2.5 text-center font-mono text-xs">
                  <div>
                    <p className="text-[10px] uppercase text-muted-foreground">Area</p>
                    <p className="font-semibold text-foreground">{baseHouse.propertyAreaMarla} Marla</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-muted-foreground">Rooms / Fans</p>
                    <p className="font-semibold text-foreground">{baseHouse.rooms} / {baseHouse.ceilingFans}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-muted-foreground">Connection</p>
                    <p className="font-semibold text-foreground">{baseHouse.wapdaConnection}</p>
                  </div>
                </div>

                {/* Sliders */}
                <div className="flex flex-col gap-3">
                  <SliderControl
                    label="Temperature"
                    value={temperature}
                    min={-10}
                    max={48}
                    step={0.5}
                    unit="°C"
                    onChange={setTemperature}
                  />
                  <SliderControl
                    label="Relative Humidity"
                    value={humidity}
                    min={10}
                    max={98}
                    step={1}
                    unit="%"
                    onChange={setHumidity}
                  />
                  <SliderControl
                    label="Solar Radiation"
                    value={solarRadiation}
                    min={0}
                    max={1050}
                    step={10}
                    unit="W/m²"
                    onChange={setSolarRadiation}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <SliderControl
                      label="Hour of Day"
                      value={hour}
                      min={0}
                      max={23}
                      step={1}
                      unit=":00"
                      onChange={setHour}
                    />
                    <SliderControl
                      label="Month"
                      value={month}
                      min={1}
                      max={12}
                      step={1}
                      unit={` (${MONTH_NAMES[month - 1]})`}
                      onChange={setMonth}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <SliderControl
                      label="AC Units"
                      value={airConditioners}
                      min={0}
                      max={10}
                      step={1}
                      unit=""
                      onChange={setAcOverride}
                    />
                    <SliderControl
                      label="Heaters"
                      value={electricHeaters}
                      min={0}
                      max={8}
                      step={1}
                      unit=""
                      onChange={setHeaterOverride}
                    />
                    <SliderControl
                      label="Residents"
                      value={people}
                      min={1}
                      max={16}
                      step={1}
                      unit=""
                      onChange={setPeopleOverride}
                    />
                  </div>

                  {track === "track_b" ? (
                    <div className="glass-inset rounded-xl p-3">
                      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-primary">
                        Track B Past-Demand Lags (kW)
                      </p>
                      <div className="grid grid-cols-2 gap-3">
                        <SliderControl
                          label="Usage 1h Ago"
                          value={lag1h}
                          min={0}
                          max={8}
                          step={0.05}
                          unit=" kW"
                          onChange={setLag1h}
                        />
                        <SliderControl
                          label="Usage 24h Ago"
                          value={lag24h}
                          min={0}
                          max={8}
                          step={0.05}
                          unit=" kW"
                          onChange={setLag24h}
                        />
                      </div>
                    </div>
                  ) : null}

                  <div className="flex items-center justify-between pt-1">
                    <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
                      <input
                        type="checkbox"
                        checked={isWeekend}
                        onChange={(e) => setIsWeekend(e.target.checked)}
                        className="h-4 w-4 rounded accent-primary"
                      />
                      Weekend (Sat / Sun)
                    </label>
                    <span className="font-mono text-xs text-muted-foreground">
                      Wind {windSpeed} km/h · {pressure} hPa
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Right Column: Live Prediction Readouts & 24-Hour Simulation Curve (7 cols) */}
            <div className="flex flex-col gap-4 lg:col-span-7">
              {modelLoading || !prediction ? (
                <LoadingState message="Loading compiled LightGBM decision trees into browser memory..." />
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* Primary LightGBM Prediction Card */}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <Card className="h-full border-primary/40">
                        <CardContent className="pt-4">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-primary">
                              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                              LightGBM Prediction ({track === "track_a" ? "Track A" : "Track B"})
                            </span>
                            <StatusBadge tone="success">
                              {track === "track_a" ? "R² 0.651" : "R² 0.773"}
                            </StatusBadge>
                          </div>
                          <div className="mt-3 flex items-baseline gap-1.5">
                            <span className="text-[36px] font-bold tracking-tight tabular-nums text-foreground">
                              <NumberFlow
                                value={prediction.lgbmKw}
                                format={{
                                  minimumFractionDigits: 3,
                                  maximumFractionDigits: 3,
                                }}
                              />
                            </span>
                            <span className="text-base font-medium text-muted-foreground">
                              kW
                            </span>
                          </div>
                          <p className="mt-2 text-xs text-muted-foreground">
                            Est. hourly energy: {prediction.lgbmKw.toFixed(2)} kWh · House mean:{" "}
                            {baseHouse.meanUsageKw.toFixed(2)} kW
                          </p>
                        </CardContent>
                      </Card>
                    </motion.div>

                    {/* Linear Regression Baseline Comparison Card */}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, delay: 0.05 }}
                    >
                      <Card className="h-full">
                        <CardContent className="pt-4">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                              <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
                              Linear Baseline (Ridge)
                            </span>
                            <StatusBadge tone="warning">
                              {track === "track_a" ? "Underfitting (R² 0.40)" : "R² 0.739"}
                            </StatusBadge>
                          </div>
                          <div className="mt-3 flex items-baseline gap-1.5">
                            <span className="text-[36px] font-bold tracking-tight tabular-nums text-foreground">
                              <NumberFlow
                                value={prediction.linearKw}
                                format={{
                                  minimumFractionDigits: 3,
                                  maximumFractionDigits: 3,
                                }}
                              />
                            </span>
                            <span className="text-base font-medium text-muted-foreground">
                              kW
                            </span>
                          </div>
                          <p className="mt-2 text-xs text-muted-foreground">
                            Difference vs LightGBM:{" "}
                            <span className="font-mono font-semibold text-foreground">
                              {prediction.deltaKw >= 0 ? "+" : ""}
                              {prediction.deltaKw.toFixed(3)} kW
                            </span>
                          </p>
                        </CardContent>
                      </Card>
                    </motion.div>
                  </div>

                  {/* Engineered Physics Diagnostics */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="glass-panel rounded-2xl p-3">
                      <p className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                        <Snowflake className="h-3.5 w-3.5 text-sky-500" aria-hidden="true" />
                        Cooling Degree Hrs
                      </p>
                      <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-foreground">
                        {prediction.coolingDegreeHours.toFixed(1)} °C
                      </p>
                    </div>
                    <div className="glass-panel rounded-2xl p-3">
                      <p className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                        <Flame className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                        Heating Degree Hrs
                      </p>
                      <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-foreground">
                        {prediction.heatingDegreeHours.toFixed(1)} °C
                      </p>
                    </div>
                    <div className="glass-panel rounded-2xl p-3">
                      <p className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                        <Sun className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
                        Apparent Temp
                      </p>
                      <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-foreground">
                        {prediction.apparentTempC.toFixed(1)} °C
                      </p>
                    </div>
                  </div>

                  {/* 24-Hour Diurnal Forecast Simulation Chart */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-base">
                        <Activity className="h-4 w-4 text-primary" aria-hidden="true" />
                        24-Hour Load Simulation ({baseHouse.houseId} ·{" "}
                        {REWDP_CITY_BASELINES.find((c) => c.id === city)?.name})
                      </CardTitle>
                      <CardDescription>
                        Live client-side JS inference comparing LightGBM vs. Linear Regression across all 24 hours.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[265px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <ComposedChart
                            data={curve24h}
                            margin={{ top: 10, right: 12, left: -8, bottom: 0 }}
                          >
                            <CartesianGrid
                              strokeDasharray="3 3"
                              vertical={false}
                              stroke="rgba(15, 23, 42, 0.08)"
                            />
                            <XAxis
                              dataKey="label"
                              interval={2}
                              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                              tickLine={false}
                            />
                            <YAxis
                              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                              tickLine={false}
                              axisLine={false}
                              unit=" kW"
                            />
                            <RechartsTooltip
                              contentStyle={{
                                backgroundColor: "var(--popover)",
                                border: "1px solid var(--glass-border)",
                                borderRadius: "12px",
                                fontSize: "12px",
                                color: "var(--popover-foreground)",
                              }}
                            />
                            <Legend wrapperStyle={{ fontSize: "12px" }} />
                            <Area
                              type="monotone"
                              dataKey="lgbmKw"
                              name="LightGBM (Non-Linear)"
                              stroke="#0a84ff"
                              fill="#0a84ff"
                              fillOpacity={0.16}
                              strokeWidth={2.5}
                              isAnimationActive={false}
                            />
                            <Line
                              type="monotone"
                              dataKey="linearKw"
                              name="Linear Baseline (Ridge)"
                              stroke="#e1543f"
                              strokeDasharray="5 4"
                              strokeWidth={2}
                              dot={false}
                              isAnimationActive={false}
                            />
                          </ComposedChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>
          </div>
        </TabsContent>

        {/* ==================== TAB 2: COMPILED BENCHMARKS & AUDIT ==================== */}
        <TabsContent value="benchmarks" className="mt-4 flex flex-col gap-5">
          {/* Audit KPI Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card>
              <CardContent className="pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Cleaned Active Dataset
                </p>
                <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">
                  {audit.cleaned_hourly_rows.toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  From {audit.raw_hourly_rows.toLocaleString()} raw hourly rows ({audit.removed_dead_streak_rows.toLocaleString()} dead-meter rows removed)
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Stratified N-Sample
                </p>
                <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">
                  {audit.nsample_rows.toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {audit.nsample_train_rows.toLocaleString()} train / {audit.nsample_test_rows.toLocaleString()} test across 59 homes
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Best Track A (No Lags)
                </p>
                <p className="mt-2 flex items-baseline gap-2 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                  0.296 kW
                  <span className="text-sm font-medium text-muted-foreground">
                    MAE · R² 0.669
                  </span>
                </p>
                <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                  <TrendingDown className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                  46.2% MAE reduction vs NB20 Linear (0.550 kW)
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Best Track B (+Demand Lags)
                </p>
                <p className="mt-2 flex items-baseline gap-2 text-2xl font-bold tabular-nums text-primary">
                  0.221 kW
                  <span className="text-sm font-medium text-muted-foreground">
                    MAE · R² 0.776
                  </span>
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  MedAE 0.081 kW · Chronological R² 0.735
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Model Comparison Matrix */}
          <Card>
            <CardHeader className="flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Compiled Model Comparison Matrix</CardTitle>
                <CardDescription>
                  Observed results from `Ml-part/outputs/improved_pipeline/model_comparison_metrics.csv`.
                </CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <SimpleSelect
                  ariaLabel="Filter split"
                  value={benchmarkSplit}
                  onValueChange={(v) =>
                    setBenchmarkSplit(v as "N-Sample (118k)" | "Chronological (456k)")
                  }
                  options={[
                    { value: "N-Sample (118k)", label: "Stratified N-Sample (118k)" },
                    { value: "Chronological (456k)", label: "Chronological Holdout (456k)" },
                  ]}
                />
                <SimpleSelect
                  ariaLabel="Filter track"
                  value={benchmarkTrack}
                  onValueChange={(v) =>
                    setBenchmarkTrack(
                      v as "all" | "Track A (Weather+Context)" | "Track B (+Demand Lags)"
                    )
                  }
                  options={[
                    { value: "all", label: "Both Tracks (A & B)" },
                    { value: "Track A (Weather+Context)", label: "Track A (Weather+Context)" },
                    { value: "Track B (+Demand Lags)", label: "Track B (+Demand Lags)" },
                  ]}
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-border bg-muted/60 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      <th className="px-4 py-2.5">Track</th>
                      <th className="px-4 py-2.5">Model</th>
                      <th className="px-4 py-2.5 text-right">Train R²</th>
                      <th className="px-4 py-2.5 text-right">Test MAE</th>
                      <th className="px-4 py-2.5 text-right">Test RMSE</th>
                      <th className="px-4 py-2.5 text-right">Test R²</th>
                      <th className="px-4 py-2.5 text-right">Test MedAE</th>
                      <th className="px-4 py-2.5 text-right">Peak MAE</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border font-mono text-xs tabular-nums">
                    {filteredBenchmarks.map((r) => {
                      const isBest =
                        r.Model.includes("Ensemble") || r.Model.includes("MAE/L1");
                      return (
                        <tr
                          key={`${r.Split}-${r.Track}-${r.Model}`}
                          className={
                            isBest
                              ? "bg-primary/[0.06] font-semibold text-foreground"
                              : "hover:bg-white/45 dark:hover:bg-white/[0.04]"
                          }
                        >
                          <td className="px-4 py-2.5 font-sans text-xs">
                            {r.Track.startsWith("Track A") ? "Track A" : "Track B"}
                          </td>
                          <td className="px-4 py-2.5 font-sans text-[13px] font-medium text-foreground">
                            {r.Model}
                          </td>
                          <td className="px-4 py-2.5 text-right">
                            {typeof r.Train_R2 === "number"
                              ? r.Train_R2.toFixed(4)
                              : "—"}
                          </td>
                          <td className="px-4 py-2.5 text-right">{r.Test_MAE.toFixed(4)}</td>
                          <td className="px-4 py-2.5 text-right">{r.Test_RMSE.toFixed(4)}</td>
                          <td className="px-4 py-2.5 text-right">{r.Test_R2.toFixed(4)}</td>
                          <td className="px-4 py-2.5 text-right">{r.Test_MedAE.toFixed(4)}</td>
                          <td className="px-4 py-2.5 text-right">
                            {r.Test_Peak_MAE.toFixed(4)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* City-Wise R2 + Top Feature Importance Charts */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>City-Wise Variance Explained (R² %)</CardTitle>
                <CardDescription>
                  N-Sample Stacked Ensemble across all 6 Pakistani climatic zones.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={cityBenchmarkChart}
                      margin={{ top: 10, right: 10, left: -12, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="rgba(15, 23, 42, 0.08)"
                      />
                      <XAxis
                        dataKey="name"
                        tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 100]}
                        unit="%"
                        tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <RechartsTooltip
                        contentStyle={{
                          backgroundColor: "var(--popover)",
                          border: "1px solid var(--glass-border)",
                          borderRadius: "12px",
                          fontSize: "12px",
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: "12px" }} />
                      <Bar
                        dataKey="trackAR2"
                        name="Track A R² (%)"
                        fill="#0d9488"
                        radius={[6, 6, 0, 0]}
                        isAnimationActive={false}
                      />
                      <Bar
                        dataKey="trackBR2"
                        name="Track B R² (%)"
                        fill="#2563eb"
                        radius={[6, 6, 0, 0]}
                        isAnimationActive={false}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top 10 Track A Features (Mean Share %)</CardTitle>
                <CardDescription>
                  Combined LightGBM + XGBoost importance without demand lags.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={topFeaturesTrackA}
                      layout="vertical"
                      margin={{ top: 4, right: 16, left: 32, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        horizontal={false}
                        stroke="rgba(15, 23, 42, 0.08)"
                      />
                      <XAxis
                        type="number"
                        unit="%"
                        tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="feature"
                        width={130}
                        tick={{ fill: "var(--foreground)", fontSize: 11 }}
                        tickLine={false}
                      />
                      <RechartsTooltip
                        contentStyle={{
                          backgroundColor: "var(--popover)",
                          border: "1px solid var(--glass-border)",
                          borderRadius: "12px",
                          fontSize: "12px",
                        }}
                      />
                      <Bar
                        dataKey="sharePct"
                        name="Importance (%)"
                        fill="#0d9488"
                        radius={[0, 6, 6, 0]}
                        isAnimationActive={false}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SliderControl({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (next: number) => void;
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="font-medium text-muted-foreground">{label}</span>
        <span className="font-mono font-semibold tabular-nums text-foreground">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-900/15 accent-primary dark:bg-white/20"
      />
    </div>
  );
}
