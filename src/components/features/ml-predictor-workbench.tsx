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
  CloudSun,
  Cpu,
  Droplets,
  FileSpreadsheet,
  Flame,
  Gauge,
  Home,
  Lightbulb,
  MapPin,
  Minus,
  Plus,
  RefreshCw,
  Snowflake,
  Sparkles,
  Sun,
  TrendingDown,
  Wind,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { COMPILED_ML_RESULTS } from "@/data/compiled-results";
import { BatchCsvPredictor } from "@/components/features/batch-csv-predictor";
import { REWDP_CITY_BASELINES, type CityId } from "@/data/rewdp-reference";
import type { HouseholdProfile, PredictionInputs } from "@/lib/ml/features";
import {
  loadCompiledLGBM,
  predictBoth,
  simulate24HourCurve,
  type CompiledLGBMModel,
  type DualPredictionResult,
  type HourlyCurvePoint,
  type ModelTrack,
} from "@/lib/ml/predictor";
import {
  CITY_COORDINATES,
  fetchLiveCityWeather,
  type LiveWeatherData,
} from "@/lib/weather/open-meteo";
import { useAppStore } from "@/store/app-store";
import { cn } from "@/lib/utils";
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

interface HouseSizeTemplate {
  id: string;
  label: string;
  propertyAreaMarla: number;
  coveredArea: number;
  floors: number;
  rooms: number;
  people: number;
  airConditioners: number;
  airCoolers: number;
  ceilingFans: number;
  refrigerators: number;
  electricHeaters: number;
  geysers: number;
  waterPumps: number;
  ups: number;
  wapdaConnection: string;
}

const HOUSE_TEMPLATES: HouseSizeTemplate[] = [
  {
    id: "small",
    label: "5 Marla (Small)",
    propertyAreaMarla: 5,
    coveredArea: 1100,
    floors: 1,
    rooms: 3,
    people: 4,
    airConditioners: 1,
    airCoolers: 1,
    ceilingFans: 4,
    refrigerators: 1,
    electricHeaters: 1,
    geysers: 1,
    waterPumps: 1,
    ups: 1,
    wapdaConnection: "1_phase",
  },
  {
    id: "medium",
    label: "10 Marla (Medium)",
    propertyAreaMarla: 10,
    coveredArea: 2200,
    floors: 2,
    rooms: 5,
    people: 5,
    airConditioners: 2,
    airCoolers: 1,
    ceilingFans: 7,
    refrigerators: 1,
    electricHeaters: 1,
    geysers: 2,
    waterPumps: 1,
    ups: 1,
    wapdaConnection: "3_phase",
  },
  {
    id: "large",
    label: "1 Kanal (Large)",
    propertyAreaMarla: 20,
    coveredArea: 4200,
    floors: 2,
    rooms: 8,
    people: 8,
    airConditioners: 5,
    airCoolers: 0,
    ceilingFans: 11,
    refrigerators: 2,
    electricHeaters: 2,
    geysers: 3,
    waterPumps: 2,
    ups: 1,
    wapdaConnection: "3_phase",
  },
];

interface PredictedSnapshot {
  city: CityId;
  track: ModelTrack;
  weatherSource: "live-api" | "custom";
  weatherLabel: string;
  result: DualPredictionResult;
  curve24h: HourlyCurvePoint[];
  dailyUnitsKwh: number;
  monthlyUnitsKwh: number;
  inputsUsed: PredictionInputs;
  predictedAt: string;
}

function getMonthlySlabMeta(monthlyUnits: number): {
  label: string;
  tone: "success" | "info" | "warning" | "danger";
} {
  if (monthlyUnits <= 200) {
    return { label: "Low / Protected Slab (≤ 200 Units)", tone: "success" };
  }
  if (monthlyUnits <= 400) {
    return { label: "Moderate Domestic Usage (201–400 Units)", tone: "info" };
  }
  if (monthlyUnits <= 700) {
    return { label: "High Cooling / Heating Usage (401–700 Units)", tone: "warning" };
  }
  return { label: "Heavy Peak Usage (700+ Units)", tone: "danger" };
}

/**
 * Step-by-step client-side ML predictor for ANY user-entered house:
 * 1. Real City Cards with landmark photography
 * 2. Live Weather API (Open-Meteo)
 * 3. User's own House & Appliance Details
 * 4. Predict Button -> Pure-JS LightGBM & Linear Baseline + Plain-Language Units Summary
 */
export function MlPredictorWorkbench() {
  const storeCity = useAppStore((s) => s.selectedCity);
  const setStoreCity = useAppStore((s) => s.setSelectedCity);

  const [city, setCity] = React.useState<CityId>(
    storeCity === "all" ? "lahore" : storeCity
  );

  // User's own house details (no dataset House21/House22 dependency)
  const [propertyAreaMarla, setPropertyAreaMarla] = React.useState<number>(10);
  const [floors, setFloors] = React.useState<number>(2);
  const [rooms, setRooms] = React.useState<number>(5);
  const [people, setPeople] = React.useState<number>(5);
  const [airConditioners, setAirConditioners] = React.useState<number>(2);
  const [airCoolers, setAirCoolers] = React.useState<number>(1);
  const [ceilingFans, setCeilingFans] = React.useState<number>(7);
  const [refrigerators, setRefrigerators] = React.useState<number>(1);
  const [electricHeaters, setElectricHeaters] = React.useState<number>(1);
  const [geysers, setGeysers] = React.useState<number>(2);
  const [waterPumps, setWaterPumps] = React.useState<number>(1);
  const [ups, setUps] = React.useState<number>(1);
  const [wapdaConnection, setWapdaConnection] = React.useState<string>("3_phase");
  const [ownerRented, setOwnerRented] = React.useState<string>("owner");

  // Live Weather API state
  const [liveWeather, setLiveWeather] = React.useState<LiveWeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = React.useState<boolean>(false);
  const [weatherError, setWeatherError] = React.useState<string | null>(null);
  const [weatherSource, setWeatherSource] = React.useState<"live-api" | "custom">("live-api");

  // Active weather & time inputs
  const [track, setTrack] = React.useState<ModelTrack>("track_a");
  const [temperature, setTemperature] = React.useState<number>(25.0);
  const [humidity, setHumidity] = React.useState<number>(58);
  const [dewPoint, setDewPoint] = React.useState<number>(16.0);
  const [windSpeed, setWindSpeed] = React.useState<number>(7.0);
  const [windDirection, setWindDirection] = React.useState<number>(180);
  const [solarRadiation, setSolarRadiation] = React.useState<number>(420);
  const [pressure, setPressure] = React.useState<number>(1010);
  const [precipitation, setPrecipitation] = React.useState<number>(0);
  const [uvIndex, setUvIndex] = React.useState<number>(4);
  const [hour, setHour] = React.useState<number>(14);
  const [month, setMonth] = React.useState<number>(1);
  const [dayOfWeek, setDayOfWeek] = React.useState<number>(4);

  // Optional recent usage lags (only when Track B is explicitly chosen)
  const [lag1h, setLag1h] = React.useState<number>(0.8);
  const [lag24h, setLag24h] = React.useState<number>(0.75);

  // Compiled User-House LightGBM models cache
  const [loadedModels, setLoadedModels] = React.useState<
    Partial<Record<ModelTrack, CompiledLGBMModel>>
  >({});
  const [modelError, setModelError] = React.useState<string | null>(null);
  const lgbmModel = loadedModels[track] ?? null;
  const modelLoading = !lgbmModel && !modelError;

  // Explicit Predict output snapshot
  const [predictionSnapshot, setPredictionSnapshot] =
    React.useState<PredictedSnapshot | null>(null);
  const [isDirty, setIsDirty] = React.useState<boolean>(true);
  const resultsRef = React.useRef<HTMLDivElement | null>(null);

  // Compiled benchmark table filters
  const [benchmarkSplit, setBenchmarkSplit] = React.useState<
    "N-Sample (118k)" | "Chronological (456k)"
  >("N-Sample (118k)");
  const [benchmarkTrack, setBenchmarkTrack] = React.useState<
    "all" | "Track A (Weather+Context)" | "Track B (+Demand Lags)"
  >("all");

  const loadCityWeather = React.useCallback(async (targetCity: CityId, notify = false) => {
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const wx = await fetchLiveCityWeather(targetCity);
      setLiveWeather(wx);
      setTemperature(wx.temperature);
      setHumidity(wx.humidity);
      setDewPoint(wx.dewPoint);
      setWindSpeed(wx.windSpeed);
      setWindDirection(wx.windDirection);
      setSolarRadiation(wx.solarRadiation);
      setPressure(wx.pressure);
      setPrecipitation(wx.precipitation);
      setUvIndex(wx.uvIndex);
      setHour(wx.hour);
      setMonth(wx.month);
      setDayOfWeek(wx.dayOfWeek);
      setWeatherSource("live-api");
      setIsDirty(true);
      if (notify) {
        toast.success(
          `Live weather loaded for ${REWDP_CITY_BASELINES.find((c) => c.id === targetCity)?.name ?? targetCity}: ${wx.temperature.toFixed(1)}°C, ${wx.weatherLabel}`
        );
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not reach Open-Meteo Weather API";
      setWeatherError(msg);
      const fallback = COMPILED_ML_RESULTS.citySummary.find(
        (c) => c.city === targetCity
      );
      if (fallback) {
        setTemperature(Number(fallback.mean_temp_c.toFixed(1)));
        setHumidity(Math.round(fallback.mean_humidity_pct));
        setPressure(Math.round(fallback.mean_pressure_hpa));
        setWindSpeed(Number(fallback.mean_wind_kmh.toFixed(1)));
        setSolarRadiation(Math.round(fallback.mean_solar_wm2));
      }
      setWeatherSource("custom");
    } finally {
      setWeatherLoading(false);
    }
  }, []);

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

  React.useEffect(() => {
    let active = true;
    fetchLiveCityWeather(city)
      .then((wx) => {
        if (!active) return;
        setLiveWeather(wx);
        setTemperature(wx.temperature);
        setHumidity(wx.humidity);
        setDewPoint(wx.dewPoint);
        setWindSpeed(wx.windSpeed);
        setWindDirection(wx.windDirection);
        setSolarRadiation(wx.solarRadiation);
        setPressure(wx.pressure);
        setPrecipitation(wx.precipitation);
        setUvIndex(wx.uvIndex);
        setHour(wx.hour);
        setMonth(wx.month);
        setDayOfWeek(wx.dayOfWeek);
        setWeatherSource("live-api");
      })
      .catch((err) => {
        if (!active) return;
        setWeatherError(
          err instanceof Error ? err.message : "Could not reach Open-Meteo Weather API"
        );
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCityCardSelect = (nextCity: CityId) => {
    setCity(nextCity);
    setStoreCity(nextCity);
    setIsDirty(true);
    void loadCityWeather(nextCity, true);
  };

  const applyHouseTemplate = (tpl: HouseSizeTemplate) => {
    setPropertyAreaMarla(tpl.propertyAreaMarla);
    setFloors(tpl.floors);
    setRooms(tpl.rooms);
    setPeople(tpl.people);
    setAirConditioners(tpl.airConditioners);
    setAirCoolers(tpl.airCoolers);
    setCeilingFans(tpl.ceilingFans);
    setRefrigerators(tpl.refrigerators);
    setElectricHeaters(tpl.electricHeaters);
    setGeysers(tpl.geysers);
    setWaterPumps(tpl.waterPumps);
    setUps(tpl.ups);
    setWapdaConnection(tpl.wapdaConnection);
    setIsDirty(true);
    toast.success(`Filled ${tpl.label} house specifications`);
  };

  const userHouseProfile: HouseholdProfile = React.useMemo(() => {
    // Covered Area in REWD-P metadata is stored in Marla (~0.85 * Plot Area Marla)
    const coveredArea = Number((propertyAreaMarla * 0.85).toFixed(2));
    return {
      city,
      people,
      propertyAreaMarla,
      coveredArea,
      floors,
      rooms,
      airConditioners,
      airCoolers,
      refrigerators,
      ceilingFans,
      waterPumps,
      electricHeaters,
      geysers,
      ups,
      roomAreaSqft: 168,
      otherDevices: 1,
      wapdaConnection,
      ownerRented,
      meanUsageKw: lag1h,
      medianUsageKw: lag24h,
      p90UsageKw: lag1h * 2,
      maxUsageKw: 6,
      cleanHours: 0,
    };
  }, [
    city,
    people,
    propertyAreaMarla,
    floors,
    rooms,
    airConditioners,
    airCoolers,
    refrigerators,
    ceilingFans,
    waterPumps,
    electricHeaters,
    geysers,
    ups,
    wapdaConnection,
    ownerRented,
    lag1h,
    lag24h,
  ]);

  const currentInputs: PredictionInputs = React.useMemo(() => {
    return {
      city,
      household: userHouseProfile,
      temperature,
      humidity,
      dew: Math.min(dewPoint, temperature),
      precipitation,
      windSpeed,
      windDirection,
      pressure,
      solarRadiation,
      solarEnergy: Number((solarRadiation * 0.0036).toFixed(3)),
      uvIndex,
      hour,
      month,
      dayOfWeek,
      tempRollMean3h: temperature,
      tempRollMean24h: temperature,
      humRollMean24h: humidity,
      tempDiff1h: 0,
      tempDiff24h: 0,
      usageLag1h: lag1h,
      usageLag2h: (lag1h + lag24h) / 2,
      usageLag3h: lag24h,
      usageLag24h: lag24h,
      usageLag48h: lag24h,
      usageLag168h: lag24h,
      usageRollMean24h: (lag1h + lag24h) / 2,
      usageRollStd24h: Math.max(Math.abs(lag1h - lag24h) * 0.5, 0.15),
      usageRollMean168h: lag24h,
    };
  }, [
    city,
    userHouseProfile,
    temperature,
    humidity,
    dewPoint,
    precipitation,
    windSpeed,
    windDirection,
    pressure,
    solarRadiation,
    uvIndex,
    hour,
    month,
    dayOfWeek,
    lag1h,
    lag24h,
  ]);

  const handlePredictClick = () => {
    if (!lgbmModel) {
      toast.error("Compiled LightGBM model is still loading. Please wait a moment.");
      return;
    }
    const result = predictBoth(track, currentInputs, lgbmModel);
    const curve24h = simulate24HourCurve(track, currentInputs, lgbmModel);
    const dailyUnitsKwh = curve24h.reduce((sum, pt) => sum + pt.lgbmKw, 0);
    const monthlyUnitsKwh = dailyUnitsKwh * 30;
    const weatherLabel =
      weatherSource === "live-api" && liveWeather
        ? liveWeather.weatherLabel
        : "Custom Weather";

    setPredictionSnapshot({
      city,
      track,
      weatherSource,
      weatherLabel,
      result,
      curve24h,
      dailyUnitsKwh,
      monthlyUnitsKwh,
      inputsUsed: currentInputs,
      predictedAt: new Date().toLocaleTimeString(),
    });
    setIsDirty(false);

    const cityName =
      REWDP_CITY_BASELINES.find((c) => c.id === city)?.name ?? city;
    toast.success(
      `Predicted ${result.lgbmKw.toFixed(2)} kW (~${Math.round(monthlyUnitsKwh)} Units/month) for your ${propertyAreaMarla} Marla house in ${cityName}`
    );
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 80);
  };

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

  const selectedCityMeta =
    REWDP_CITY_BASELINES.find((c) => c.id === city) ?? REWDP_CITY_BASELINES[0];
  const { audit } = COMPILED_ML_RESULTS;

  return (
    <div className="flex flex-col gap-6">
      <Tabs defaultValue="predictor">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="predictor">
              <Sparkles className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Predict Your House Usage
            </TabsTrigger>
            <TabsTrigger value="batch">
              <FileSpreadsheet className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Multiple Testing (CSV)
            </TabsTrigger>
            <TabsTrigger value="benchmarks">
              <Award className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Compiled ML Results & Audit
            </TabsTrigger>
          </TabsList>

          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone="success">
              <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" />
              {lgbmModel
                ? `Algorithm: LightGBM Monotone GBDT (${lgbmModel.trees.length} trees) + Ridge`
                : "Loading Model..."}
            </StatusBadge>
            <StatusBadge tone="info">Open-Meteo Live Weather</StatusBadge>
          </div>
        </div>

        {/* ==================== TAB 1: STEP-BY-STEP PREDICTOR ==================== */}
        <TabsContent value="predictor" className="mt-5 flex flex-col gap-6">
          {/* STEP 1: CITY CARDS WITH REAL PICTURES FIRST */}
          <section aria-label="Step 1: Select Your City">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="btn-primary-glass flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-primary-foreground">
                  1
                </span>
                <div>
                  <h2 className="text-base font-semibold text-foreground">
                    Select Your City
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Pick your city below — live current weather is fetched automatically for your location.
                  </p>
                </div>
              </div>
              <StatusBadge tone="primary">
                <MapPin className="mr-1 h-3 w-3" aria-hidden="true" />
                Selected: {selectedCityMeta.name}
              </StatusBadge>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {REWDP_CITY_BASELINES.map((c, idx) => {
                const isSelected = c.id === city;
                const coord = CITY_COORDINATES[c.id];
                return (
                  <motion.button
                    key={c.id}
                    type="button"
                    onClick={() => handleCityCardSelect(c.id)}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      type: "spring",
                      stiffness: 280,
                      damping: 26,
                      delay: idx * 0.04,
                    }}
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.985 }}
                    aria-pressed={isSelected}
                    className={cn(
                      "glass-panel group relative flex flex-col overflow-hidden rounded-2xl text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected && "ring-2 ring-primary shadow-lg"
                    )}
                  >
                    <div className="relative h-36 w-full overflow-hidden bg-slate-200/70 dark:bg-slate-800/70">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/images/cities/${c.id}.jpg`}
                        alt={`${c.name} — ${coord.landmark}`}
                        className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/20 to-transparent"
                      />
                      <div className="absolute top-2.5 right-2.5">
                        {isSelected ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-white shadow">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            Active
                          </span>
                        ) : (
                          <span className="rounded-full bg-black/45 px-2.5 py-0.5 font-mono text-[11px] text-white backdrop-blur-md">
                            {c.climateZone.split(" ")[0]}
                          </span>
                        )}
                      </div>
                      <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between text-white">
                        <div>
                          <p className="text-base font-semibold leading-tight">
                            {c.name}
                          </p>
                          <p className="text-[11px] text-white/80">
                            {coord.landmark}
                          </p>
                        </div>
                        <span className="rounded-lg bg-black/40 px-2 py-0.5 font-mono text-xs font-semibold backdrop-blur-md">
                          {c.tempMinC}°…{c.tempMaxC}°C
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs">
                      <span className="truncate text-muted-foreground">
                        {c.climateZone}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] text-foreground">
                        City avg: {c.meanUsageKw?.toFixed(2)} kW
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </section>

          {/* STEP 2 & 3: LIVE WEATHER API + USER'S OWN HOUSE DETAILS */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            {/* STEP 2: LIVE WEATHER API CARD (5 cols on xl) */}
            <Card className="xl:col-span-5">
              <CardHeader className="flex-row items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <span className="btn-primary-glass mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-primary-foreground">
                    2
                  </span>
                  <div>
                    <CardTitle>
                      Current Weather — {selectedCityMeta.name}
                    </CardTitle>
                    <CardDescription>
                      Live Open-Meteo API reading; tweak sliders below if testing another temperature or hour.
                    </CardDescription>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  isLoading={weatherLoading}
                  onClick={() => void loadCityWeather(city, true)}
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Refresh
                </Button>
              </CardHeader>

              <CardContent className="flex flex-col gap-4">
                {weatherError ? (
                  <ErrorBanner
                    tone="warning"
                    title="Weather API Fallback Active"
                    message={`${weatherError}. Using seasonal baseline for ${selectedCityMeta.name}; adjust sliders manually below.`}
                  />
                ) : null}

                <div className="glass-inset grid grid-cols-2 gap-3 rounded-2xl p-3.5">
                  <div>
                    <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Sun className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                      Temperature
                    </p>
                    <p className="mt-0.5 font-mono text-lg font-bold text-foreground">
                      {temperature.toFixed(1)}°C
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {weatherLoading
                        ? "Fetching..."
                        : weatherSource === "live-api" && liveWeather
                        ? liveWeather.weatherLabel
                        : "Manual / Baseline"}
                    </p>
                  </div>
                  <div>
                    <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Droplets className="h-3.5 w-3.5 text-sky-500" aria-hidden="true" />
                      Humidity
                    </p>
                    <p className="mt-0.5 font-mono text-lg font-bold text-foreground">
                      {humidity}%
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Dew {dewPoint.toFixed(1)}°C
                    </p>
                  </div>
                  <div>
                    <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Wind className="h-3.5 w-3.5 text-teal-500" aria-hidden="true" />
                      Wind / Solar
                    </p>
                    <p className="mt-0.5 font-mono text-base font-bold text-foreground">
                      {windSpeed.toFixed(1)} km/h
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {Math.round(solarRadiation)} W/m²
                    </p>
                  </div>
                  <div>
                    <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <CloudSun className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
                      Local Time
                    </p>
                    <p className="mt-0.5 font-mono text-base font-bold text-foreground">
                      {String(hour).padStart(2, "0")}:00
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {MONTH_NAMES[month - 1]} · {Math.round(pressure)} hPa
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <SliderControl
                    label="Temperature"
                    value={temperature}
                    min={-10}
                    max={48}
                    step={0.5}
                    unit="°C"
                    onChange={(v) => {
                      setTemperature(v);
                      setWeatherSource("custom");
                      setIsDirty(true);
                    }}
                  />
                  <SliderControl
                    label="Humidity"
                    value={humidity}
                    min={10}
                    max={98}
                    step={1}
                    unit="%"
                    onChange={(v) => {
                      setHumidity(v);
                      setWeatherSource("custom");
                      setIsDirty(true);
                    }}
                  />
                  <SliderControl
                    label="Solar Radiation"
                    value={solarRadiation}
                    min={0}
                    max={1050}
                    step={10}
                    unit=" W/m²"
                    onChange={(v) => {
                      setSolarRadiation(v);
                      setWeatherSource("custom");
                      setIsDirty(true);
                    }}
                  />
                  <SliderControl
                    label="Wind Speed"
                    value={windSpeed}
                    min={0}
                    max={50}
                    step={0.5}
                    unit=" km/h"
                    onChange={(v) => {
                      setWindSpeed(v);
                      setWeatherSource("custom");
                      setIsDirty(true);
                    }}
                  />
                  <SliderControl
                    label="Hour of Day"
                    value={hour}
                    min={0}
                    max={23}
                    step={1}
                    unit=":00"
                    onChange={(v) => {
                      setHour(v);
                      setIsDirty(true);
                    }}
                  />
                  <SliderControl
                    label="Month"
                    value={month}
                    min={1}
                    max={12}
                    step={1}
                    unit={` (${MONTH_NAMES[month - 1]})`}
                    onChange={(v) => {
                      setMonth(v);
                      setIsDirty(true);
                    }}
                  />
                </div>
              </CardContent>
            </Card>

            {/* STEP 3: ENTER YOUR OWN HOUSE DETAILS (7 cols on xl) */}
            <Card className="xl:col-span-7">
              <CardHeader className="flex flex-col gap-3">
                <div className="flex items-start gap-2.5">
                  <span className="btn-primary-glass mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-primary-foreground">
                    3
                  </span>
                  <div className="min-w-0">
                    <CardTitle className="flex items-center gap-2">
                      <Home className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      Enter Your House Details
                    </CardTitle>
                    <CardDescription>
                      Enter your own house size, residents, connection type, and appliances (predictions adapt directly to your inputs).
                    </CardDescription>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Quick presets:
                  </span>
                  {HOUSE_TEMPLATES.map((tpl) => (
                    <Button
                      key={tpl.id}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => applyHouseTemplate(tpl)}
                    >
                      {tpl.label}
                    </Button>
                  ))}
                </div>
              </CardHeader>

              <CardContent className="flex flex-col gap-4">
                {/* House Structure & Connection */}
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <SliderControl
                    label="Plot Size"
                    value={propertyAreaMarla}
                    min={2}
                    max={40}
                    step={1}
                    unit=" Marla"
                    onChange={(v) => {
                      setPropertyAreaMarla(v);
                      setIsDirty(true);
                    }}
                  />
                  <SliderControl
                    label="Floors"
                    value={floors}
                    min={1}
                    max={4}
                    step={1}
                    unit=""
                    onChange={(v) => {
                      setFloors(v);
                      setIsDirty(true);
                    }}
                  />
                  <SliderControl
                    label="Rooms"
                    value={rooms}
                    min={1}
                    max={14}
                    step={1}
                    unit=""
                    onChange={(v) => {
                      setRooms(v);
                      setIsDirty(true);
                    }}
                  />
                  <SliderControl
                    label="Residents"
                    value={people}
                    min={1}
                    max={16}
                    step={1}
                    unit=""
                    onChange={(v) => {
                      setPeople(v);
                      setIsDirty(true);
                    }}
                  />
                </div>

                {/* Appliances Grid */}
                <div className="glass-inset grid grid-cols-2 gap-2.5 rounded-2xl p-3 sm:grid-cols-4">
                  <SliderControl
                    label="AC Units"
                    value={airConditioners}
                    min={0}
                    max={10}
                    step={1}
                    unit=""
                    onChange={(v) => {
                      setAirConditioners(v);
                      setIsDirty(true);
                    }}
                  />
                  <SliderControl
                    label="Ceiling Fans"
                    value={ceilingFans}
                    min={0}
                    max={20}
                    step={1}
                    unit=""
                    onChange={(v) => {
                      setCeilingFans(v);
                      setIsDirty(true);
                    }}
                  />
                  <SliderControl
                    label="Air Coolers"
                    value={airCoolers}
                    min={0}
                    max={6}
                    step={1}
                    unit=""
                    onChange={(v) => {
                      setAirCoolers(v);
                      setIsDirty(true);
                    }}
                  />
                  <SliderControl
                    label="Refrigerators"
                    value={refrigerators}
                    min={0}
                    max={4}
                    step={1}
                    unit=""
                    onChange={(v) => {
                      setRefrigerators(v);
                      setIsDirty(true);
                    }}
                  />
                  <SliderControl
                    label="Electric Heaters"
                    value={electricHeaters}
                    min={0}
                    max={8}
                    step={1}
                    unit=""
                    onChange={(v) => {
                      setElectricHeaters(v);
                      setIsDirty(true);
                    }}
                  />
                  <SliderControl
                    label="Geysers"
                    value={geysers}
                    min={0}
                    max={5}
                    step={1}
                    unit=""
                    onChange={(v) => {
                      setGeysers(v);
                      setIsDirty(true);
                    }}
                  />
                  <SliderControl
                    label="Water Pumps"
                    value={waterPumps}
                    min={0}
                    max={4}
                    step={1}
                    unit=""
                    onChange={(v) => {
                      setWaterPumps(v);
                      setIsDirty(true);
                    }}
                  />
                  <SliderControl
                    label="UPS Units"
                    value={ups}
                    min={0}
                    max={3}
                    step={1}
                    unit=""
                    onChange={(v) => {
                      setUps(v);
                      setIsDirty(true);
                    }}
                  />
                </div>

                {/* Connection Type, Ownership, and Prediction Mode */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      WAPDA Meter Type
                    </label>
                    <SimpleSelect
                      ariaLabel="Select WAPDA connection type"
                      value={wapdaConnection}
                      onValueChange={(v) => {
                        setWapdaConnection(v);
                        setIsDirty(true);
                      }}
                      options={[
                        { value: "1_phase", label: "Single Phase (1-Phase)" },
                        { value: "3_phase", label: "Three Phase (3-Phase)" },
                        { value: "net_meter", label: "Solar Net Meter" },
                      ]}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Occupancy
                    </label>
                    <SimpleSelect
                      ariaLabel="Select owner or rented"
                      value={ownerRented}
                      onValueChange={(v) => {
                        setOwnerRented(v);
                        setIsDirty(true);
                      }}
                      options={[
                        { value: "owner", label: "Owner Occupied" },
                        { value: "rented", label: "Rented / Tenant" },
                      ]}
                    />
                  </div>
                </div>

                <div className="glass-inset flex flex-wrap items-center justify-between gap-2.5 rounded-xl px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Prediction Mode
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {track === "track_a"
                        ? "Cold start from house & weather only"
                        : "Uses 1h & 24h recent kW readings"}
                    </p>
                  </div>
                  <GlassSegmented
                    ariaLabel="Prediction mode"
                    layoutId="user-track-thumb"
                    size="sm"
                    value={track}
                    onChange={(next) => {
                      setTrack(next as ModelTrack);
                      setIsDirty(true);
                    }}
                    options={[
                      { value: "track_a", label: "House + Weather" },
                      { value: "track_b", label: "+ Recent Usage" },
                    ]}
                  />
                </div>

                {track === "track_b" ? (
                  <div className="glass-inset grid grid-cols-2 gap-3 rounded-xl p-3">
                    <SliderControl
                      label="Your Usage 1 Hour Ago"
                      value={lag1h}
                      min={0}
                      max={8}
                      step={0.05}
                      unit=" kW"
                      onChange={(v) => {
                        setLag1h(v);
                        setIsDirty(true);
                      }}
                    />
                    <SliderControl
                      label="Your Usage Yesterday (24h)"
                      value={lag24h}
                      min={0}
                      max={8}
                      step={0.05}
                      unit=" kW"
                      onChange={(v) => {
                        setLag24h(v);
                        setIsDirty(true);
                      }}
                    />
                  </div>
                ) : null}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
                    <input
                      type="checkbox"
                      checked={dayOfWeek >= 5}
                      onChange={(e) => {
                        setDayOfWeek(e.target.checked ? 6 : 2);
                        setIsDirty(true);
                      }}
                      className="h-4 w-4 rounded accent-primary"
                    />
                    Weekend (Saturday / Sunday)
                  </label>

                  <Button
                    variant="primary"
                    size="md"
                    disabled={modelLoading || !lgbmModel}
                    onClick={handlePredictClick}
                    className="px-6 font-semibold shadow-md"
                  >
                    <Zap className="h-4 w-4" aria-hidden="true" />
                    {modelLoading ? "Loading Model..." : "Predict Electricity Usage"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {modelError ? (
            <ErrorBanner
              tone="danger"
              title="Model Load Error"
              message={modelError}
            />
          ) : null}

          {/* STEP 4 OUTPUT: PREDICTIONS, 24H CHART, AND PLAIN-LANGUAGE UNITS SUMMARY */}
          <div ref={resultsRef}>
            {modelLoading ? (
              <LoadingState message="Loading compiled User-House LightGBM model into browser memory..." />
            ) : predictionSnapshot ? (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col gap-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="btn-primary-glass flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-primary-foreground">
                      4
                    </span>
                    <div>
                      <h2 className="text-base font-semibold text-foreground">
                        Prediction Output — Your{" "}
                        {predictionSnapshot.inputsUsed.household.propertyAreaMarla} Marla House in{" "}
                        {REWDP_CITY_BASELINES.find(
                          (c) => c.id === predictionSnapshot.city
                        )?.name ?? predictionSnapshot.city}
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        Predicted in browser JavaScript at {predictionSnapshot.predictedAt} using{" "}
                        {predictionSnapshot.weatherSource === "live-api"
                          ? "live Open-Meteo weather"
                          : "your custom weather inputs"}
                        .
                      </p>
                    </div>
                  </div>
                  {isDirty ? (
                    <StatusBadge tone="warning">
                      Inputs changed — click Predict to update
                    </StatusBadge>
                  ) : (
                    <StatusBadge tone="success">Up to date</StatusBadge>
                  )}
                </div>

                {/* Top Metric Cards */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  <Card className="border-primary/40 md:col-span-4">
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-primary">
                          <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                          LightGBM Prediction
                        </span>
                        <StatusBadge tone="success">
                          {predictionSnapshot.track === "track_a" ? "R² 0.637" : "Track B"}
                        </StatusBadge>
                      </div>
                      <div className="mt-3 flex items-baseline gap-1.5">
                        <span className="text-[38px] font-bold tracking-tight tabular-nums text-foreground">
                          <NumberFlow
                            value={predictionSnapshot.result.lgbmKw}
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
                        Current hour usage:{" "}
                        <span className="font-mono font-semibold text-foreground">
                          ~{predictionSnapshot.result.lgbmKw.toFixed(2)} Units (kWh)
                        </span>
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="md:col-span-4">
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
                          Linear Baseline (Ridge)
                        </span>
                        <StatusBadge tone="warning">
                          {predictionSnapshot.track === "track_a"
                            ? "Underfitting (R² 0.32)"
                            : "Linear"}
                        </StatusBadge>
                      </div>
                      <div className="mt-3 flex items-baseline gap-1.5">
                        <span className="text-[38px] font-bold tracking-tight tabular-nums text-foreground">
                          <NumberFlow
                            value={predictionSnapshot.result.linearKw}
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
                          {predictionSnapshot.result.deltaKw >= 0 ? "+" : ""}
                          {predictionSnapshot.result.deltaKw.toFixed(3)} kW
                        </span>
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="md:col-span-4">
                    <CardContent className="flex h-full flex-col justify-between pt-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Thermal & Weather Signals
                      </p>
                      <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-xs">
                        <div className="glass-inset rounded-xl p-2">
                          <p className="flex items-center gap-1 text-[10px] text-muted-foreground">
                            <Snowflake className="h-3 w-3 text-sky-500" aria-hidden="true" />
                            CDH
                          </p>
                          <p className="mt-0.5 font-semibold text-foreground">
                            {predictionSnapshot.result.coolingDegreeHours.toFixed(1)}°
                          </p>
                        </div>
                        <div className="glass-inset rounded-xl p-2">
                          <p className="flex items-center gap-1 text-[10px] text-muted-foreground">
                            <Flame className="h-3 w-3 text-amber-500" aria-hidden="true" />
                            HDH
                          </p>
                          <p className="mt-0.5 font-semibold text-foreground">
                            {predictionSnapshot.result.heatingDegreeHours.toFixed(1)}°
                          </p>
                        </div>
                        <div className="glass-inset rounded-xl p-2">
                          <p className="flex items-center gap-1 text-[10px] text-muted-foreground">
                            <Sun className="h-3 w-3 text-rose-500" aria-hidden="true" />
                            Feels
                          </p>
                          <p className="mt-0.5 font-semibold text-foreground">
                            {predictionSnapshot.result.apparentTempC.toFixed(1)}°
                          </p>
                        </div>
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {predictionSnapshot.inputsUsed.temperature.toFixed(1)}°C ·{" "}
                        {predictionSnapshot.inputsUsed.humidity}% RH ·{" "}
                        {predictionSnapshot.weatherLabel}
                      </p>
                    </CardContent>
                  </Card>
                </div>

                {/* 24-Hour Load Forecast Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Activity className="h-4 w-4 text-primary" aria-hidden="true" />
                      24-Hour Load Curve — LightGBM vs. Linear Baseline
                    </CardTitle>
                    <CardDescription>
                      Simulated hourly electricity consumption across all 24 hours for your house under{" "}
                      {predictionSnapshot.inputsUsed.temperature.toFixed(1)}°C conditions.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[260px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart
                          data={predictionSnapshot.curve24h}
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
                            name="LightGBM (Your House)"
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

                {/* BOTTOM PLAIN-LANGUAGE ELECTRICITY UNITS SUMMARY (AFTER CHARTS) */}
                {(() => {
                  const slab = getMonthlySlabMeta(predictionSnapshot.monthlyUnitsKwh);
                  const h = predictionSnapshot.inputsUsed.household;
                  const cityName =
                    REWDP_CITY_BASELINES.find(
                      (c) => c.id === predictionSnapshot.city
                    )?.name ?? predictionSnapshot.city;
                  return (
                    <Card className="border-emerald-400/40 bg-emerald-500/[0.04]">
                      <CardHeader className="flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                            <Lightbulb className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div>
                            <CardTitle className="text-base">
                              Easy Electricity Summary (In Meter Units / kWh)
                            </CardTitle>
                            <CardDescription>
                              Plain-language estimate of how much electricity your home will probably use (1 Unit = 1 kWh).
                            </CardDescription>
                          </div>
                        </div>
                        <StatusBadge tone={slab.tone}>{slab.label}</StatusBadge>
                      </CardHeader>
                      <CardContent className="flex flex-col gap-4">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <div className="glass-inset rounded-2xl p-4">
                            <p className="text-xs font-medium text-muted-foreground">
                              Right Now (This Hour)
                            </p>
                            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-foreground">
                              ~{predictionSnapshot.result.lgbmKw.toFixed(2)}{" "}
                              <span className="text-sm font-medium text-muted-foreground">
                                Units
                              </span>
                            </p>
                            <p className="mt-1 text-[11px] text-muted-foreground">
                              At {String(predictionSnapshot.inputsUsed.hour).padStart(2, "0")}:00 local time
                            </p>
                          </div>

                          <div className="glass-inset rounded-2xl p-4">
                            <p className="text-xs font-medium text-muted-foreground">
                              Expected Daily Usage (24 Hours)
                            </p>
                            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-foreground">
                              ~{predictionSnapshot.dailyUnitsKwh.toFixed(1)}{" "}
                              <span className="text-sm font-medium text-muted-foreground">
                                Units / day
                              </span>
                            </p>
                            <p className="mt-1 text-[11px] text-muted-foreground">
                              Sum of all 24 predicted hours above
                            </p>
                          </div>

                          <div className="glass-inset rounded-2xl border-primary/30 p-4">
                            <p className="text-xs font-medium text-primary">
                              Estimated Monthly Bill Volume (30 Days)
                            </p>
                            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-foreground">
                              ~{Math.round(predictionSnapshot.monthlyUnitsKwh).toLocaleString()}{" "}
                              <span className="text-sm font-medium text-muted-foreground">
                                Units / month
                              </span>
                            </p>
                            <p className="mt-1 text-[11px] text-muted-foreground">
                              If similar weather persists this month
                            </p>
                          </div>
                        </div>

                        <div className="glass-inset rounded-2xl p-4 text-[13px] leading-relaxed text-foreground">
                          <span className="font-semibold">Summary for you: </span>
                          Based on your{" "}
                          <span className="font-semibold">
                            {h.propertyAreaMarla} Marla
                          </span>{" "}
                          home in{" "}
                          <span className="font-semibold">{cityName}</span> (
                          {h.rooms} rooms, {h.people} residents,{" "}
                          {h.airConditioners} AC
                          {h.airConditioners === 1 ? "" : "s"},{" "}
                          {h.ceilingFans} fans,{" "}
                          {h.electricHeaters} heater
                          {h.electricHeaters === 1 ? "" : "s"}) and{" "}
                          <span className="font-semibold">
                            {predictionSnapshot.inputsUsed.temperature.toFixed(1)}°C
                          </span>{" "}
                          weather, your house will probably consume around{" "}
                          <span className="font-semibold text-primary">
                            {predictionSnapshot.dailyUnitsKwh.toFixed(1)} Units per day
                          </span>{" "}
                          — which comes out to roughly{" "}
                          <span className="font-semibold text-primary">
                            {Math.round(predictionSnapshot.monthlyUnitsKwh).toLocaleString()} Units over a 30-day month
                          </span>
                          .
                          {predictionSnapshot.track === "track_a" &&
                          h.airConditioners >= 4 ? (
                            <span className="mt-2 block text-xs text-muted-foreground">
                              Tip: Large multi-AC homes vary depending on how many ACs run at once. If you know a recent hourly meter reading (kW), switch to{" "}
                              <span className="font-semibold text-foreground">+ Recent Usage</span>{" "}
                              for tighter calibration.
                            </span>
                          ) : null}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })()}
              </motion.div>
            ) : (
              <div className="glass-panel flex flex-col items-center justify-center rounded-2xl border-dashed px-6 py-8 text-center">
                <Cpu className="mb-2 h-7 w-7 text-primary" aria-hidden="true" />
                <p className="text-sm font-semibold text-foreground">
                  Ready to Predict for Your House
                </p>
                <p className="mt-1 max-w-md text-xs text-muted-foreground">
                  Select your city card above (live weather loads automatically), enter your house size & appliances, and click{" "}
                  <span className="font-semibold text-foreground">
                    Predict Electricity Usage
                  </span>{" "}
                  to see your hourly load curve and estimated monthly Units.
                </p>
              </div>
            )}
          </div>
        </TabsContent>

        {/* ==================== TAB 2: MULTIPLE TESTING (BATCH CSV) ==================== */}
        <TabsContent value="batch" className="mt-5">
          <BatchCsvPredictor />
        </TabsContent>

        {/* ==================== TAB 3: COMPILED BENCHMARKS & AUDIT ==================== */}
        <TabsContent value="benchmarks" className="mt-5 flex flex-col gap-5">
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
                  User-House Model (No House ID)
                </p>
                <p className="mt-2 flex items-baseline gap-2 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                  0.319 kW
                  <span className="text-sm font-medium text-muted-foreground">
                    MAE · R² 0.641
                  </span>
                </p>
                <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                  <TrendingDown className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                  Generalizes directly to any new user house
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
  const decimals = step < 1 ? (String(step).split(".")[1]?.length ?? 2) : 0;
  const clamp = (v: number) =>
    Number(Math.min(max, Math.max(min, v)).toFixed(decimals));

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-white/60 bg-white/55 p-2.5 dark:border-white/[0.07] dark:bg-white/[0.03]">
      <div className="flex items-baseline justify-between gap-1.5 text-xs">
        <span className="font-medium leading-tight text-foreground">{label}</span>
        {unit ? (
          <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
            {unit.trim()}
          </span>
        ) : null}
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onChange(clamp(value - step))}
          disabled={value <= min}
          aria-label={`Decrease ${label}`}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border bg-white/80 text-foreground transition-colors hover:bg-white disabled:opacity-40 cursor-pointer dark:bg-white/[0.08] dark:hover:bg-white/[0.15]"
        >
          <Minus className="h-3 w-3" aria-hidden="true" />
        </button>
        <input
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => {
            const raw = e.target.value;
            if (raw === "") return;
            const num = Number(raw);
            if (Number.isFinite(num)) {
              onChange(clamp(num));
            }
          }}
          aria-label={`${label} numeric input`}
          className="h-7 min-w-0 flex-1 rounded-lg border border-border bg-white/90 px-1 text-center font-mono text-xs font-semibold tabular-nums text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-white/[0.08]"
        />
        <button
          type="button"
          onClick={() => onChange(clamp(value + step))}
          disabled={value >= max}
          aria-label={`Increase ${label}`}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border bg-white/80 text-foreground transition-colors hover:bg-white disabled:opacity-40 cursor-pointer dark:bg-white/[0.08] dark:hover:bg-white/[0.15]"
        >
          <Plus className="h-3 w-3" aria-hidden="true" />
        </button>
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
