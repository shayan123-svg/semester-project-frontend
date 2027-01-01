"use client";

import * as React from "react";
import {
  CheckCircle2,
  Cpu,
  Download,
  FileSpreadsheet,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import type { CityId } from "@/data/rewdp-reference";
import type { HouseholdProfile, PredictionInputs } from "@/lib/ml/features";
import {
  loadCompiledLGBM,
  predictBoth,
  simulate24HourCurve,
  type CompiledLGBMModel,
  type ModelTrack,
} from "@/lib/ml/predictor";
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
import { ErrorBanner, LoadingState } from "@/components/ui/state-views";

export interface BatchCsvRow {
  label: string;
  city: CityId;
  temp_c: number;
  humidity_pct: number;
  solar_wm2: number;
  wind_kmh: number;
  hour: number;
  month: number;
  marla: number;
  floors: number;
  rooms: number;
  people: number;
  acs: number;
  fans: number;
  coolers: number;
  fridges: number;
  heaters: number;
  geysers: number;
  pumps: number;
  ups: number;
  meter_type: "1_phase" | "3_phase" | "net_meter";
  occupancy: "owner" | "rented";
  lag_1h_kw: number;
  lag_24h_kw: number;
}

export interface BatchPredictionResultRow extends BatchCsvRow {
  lgbmNowKw: number;
  linearNowKw: number;
  dailyUnits: number;
  monthlyUnits: number;
}

const CSV_HEADERS: Array<keyof BatchCsvRow> = [
  "label",
  "city",
  "temp_c",
  "humidity_pct",
  "solar_wm2",
  "wind_kmh",
  "hour",
  "month",
  "marla",
  "floors",
  "rooms",
  "people",
  "acs",
  "fans",
  "coolers",
  "fridges",
  "heaters",
  "geysers",
  "pumps",
  "ups",
  "meter_type",
  "occupancy",
  "lag_1h_kw",
  "lag_24h_kw",
];

const DEFAULT_SAMPLE_CSV = `label,city,temp_c,humidity_pct,solar_wm2,wind_kmh,hour,month,marla,floors,rooms,people,acs,fans,coolers,fridges,heaters,geysers,pumps,ups,meter_type,occupancy,lag_1h_kw,lag_24h_kw
Test 01 (Karachi 5M 2 AC 34C),karachi,34,65,750,18,15,6,5,2,4,6,2,6,0,1,0,1,1,1,3_phase,owner,1.85,1.90
Test 02 (Karachi 5M 0 AC 36C),karachi,36,55,800,15,14,5,5,1,3,5,0,4,2,1,0,1,1,1,1_phase,rented,0.75,0.80
Test 03 (Karachi 20M 5 AC 37C),karachi,37,70,850,20,22,6,20,2,7,10,5,10,0,2,0,2,2,1,3_phase,owner,4.20,4.50
Test 04 (Karachi 5M 16 ppl 23.4C),karachi,23.4,55,500,12,14,1,5,2,6,16,5,14,0,2,1,1,1,1,3_phase,owner,1.25,1.20
Test 05 (Karachi 20M Winter 16C),karachi,16,50,550,12,19,1,20,2,7,10,5,10,0,2,2,2,2,1,3_phase,owner,1.40,1.35
Test 06 (Karachi 10M Spring 28.5C),karachi,28.5,58,700,14,15,3,10,2,5,6,2,7,0,1,0,1,1,1,3_phase,owner,1.05,1.00
Test 07 (Karachi 10M Midnight 33.5C),karachi,33.5,68,0,14,0,6,10,2,5,6,3,7,0,1,0,1,1,1,3_phase,owner,1.80,1.75
Test 08 (Karachi 3M Studio 31C),karachi,31,60,650,14,15,5,3,1,2,2,1,3,0,1,0,1,1,1,1_phase,rented,0.55,0.50
Test 09 (Karachi 8M Monsoon 32C),karachi,32,78,550,18,16,7,8,2,4,6,2,6,0,1,0,1,1,1,3_phase,owner,1.30,1.25
Test 10 (Lahore 10M 3 AC 43C),lahore,43,35,840,6,15,6,10,2,5,6,3,7,0,1,0,2,1,1,3_phase,owner,2.80,2.70
Test 11 (Islamabad 10M 3 Htr 9C),islamabad,9,70,350,5,19,1,10,2,5,5,2,6,0,1,3,2,1,1,3_phase,owner,1.75,1.65
Test 12 (Multan 7M 2 AC+2 Clr 45C),multan,45,30,880,8,15,6,7,2,4,6,2,6,2,1,0,1,1,1,3_phase,owner,1.95,1.90`;

const VALID_CITIES = new Set<CityId>([
  "islamabad",
  "karachi",
  "lahore",
  "multan",
  "peshawar",
  "skardu",
]);

function normalizeCity(val: string): CityId {
  const clean = val.trim().toLowerCase() as CityId;
  return VALID_CITIES.has(clean) ? clean : "lahore";
}

function normalizeMeter(val: string): "1_phase" | "3_phase" | "net_meter" {
  const v = val.trim().toLowerCase();
  if (v === "1_phase" || v === "1phase" || v === "single") return "1_phase";
  if (v === "net_meter" || v === "netmeter" || v === "solar") return "net_meter";
  return "3_phase";
}

function normalizeOccupancy(val: string): "owner" | "rented" {
  return val.trim().toLowerCase().includes("rent") ? "rented" : "owner";
}

function numOr(val: string | undefined, fallback: number): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function parseCsvText(csvText: string): BatchCsvRow[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length === 0) return [];

  const firstParts = lines[0].split(",").map((s) => s.trim().toLowerCase());
  const hasHeader =
    firstParts.includes("city") ||
    firstParts.includes("temp_c") ||
    firstParts.includes("acs");

  const headerMap = new Map<string, number>();
  if (hasHeader) {
    firstParts.forEach((h, idx) => headerMap.set(h, idx));
  } else {
    CSV_HEADERS.forEach((h, idx) => headerMap.set(h, idx));
  }

  const dataLines = hasHeader ? lines.slice(1) : lines;
  return dataLines.map((line, i) => {
    const cols = line.split(",").map((s) => s.trim());
    const get = (key: keyof BatchCsvRow) => {
      const idx = headerMap.get(key);
      return idx !== undefined ? cols[idx] : undefined;
    };
    return {
      label: get("label") || `Sample ${i + 1}`,
      city: normalizeCity(get("city") ?? "lahore"),
      temp_c: numOr(get("temp_c"), 30),
      humidity_pct: numOr(get("humidity_pct"), 55),
      solar_wm2: numOr(get("solar_wm2"), 600),
      wind_kmh: numOr(get("wind_kmh"), 8),
      hour: Math.min(23, Math.max(0, Math.round(numOr(get("hour"), 15)))),
      month: Math.min(12, Math.max(1, Math.round(numOr(get("month"), 6)))),
      marla: Math.max(1, numOr(get("marla"), 10)),
      floors: Math.max(1, Math.round(numOr(get("floors"), 2))),
      rooms: Math.max(1, Math.round(numOr(get("rooms"), 5))),
      people: Math.max(1, Math.round(numOr(get("people"), 5))),
      acs: Math.max(0, Math.round(numOr(get("acs"), 2))),
      fans: Math.max(0, Math.round(numOr(get("fans"), 6))),
      coolers: Math.max(0, Math.round(numOr(get("coolers"), 0))),
      fridges: Math.max(0, Math.round(numOr(get("fridges"), 1))),
      heaters: Math.max(0, Math.round(numOr(get("heaters"), 0))),
      geysers: Math.max(0, Math.round(numOr(get("geysers"), 1))),
      pumps: Math.max(0, Math.round(numOr(get("pumps"), 1))),
      ups: Math.max(0, Math.round(numOr(get("ups"), 1))),
      meter_type: normalizeMeter(get("meter_type") ?? "3_phase"),
      occupancy: normalizeOccupancy(get("occupancy") ?? "owner"),
      lag_1h_kw: Math.max(0, numOr(get("lag_1h_kw"), 1.2)),
      lag_24h_kw: Math.max(0, numOr(get("lag_24h_kw"), 1.1)),
    };
  });
}

function rowsToCsv(rows: BatchCsvRow[]): string {
  const header = CSV_HEADERS.join(",");
  const body = rows.map((r) => CSV_HEADERS.map((h) => String(r[h])).join(","));
  return [header, ...body].join("\n");
}

function rowToPredictionInputs(r: BatchCsvRow): PredictionInputs {
  const house: HouseholdProfile = {
    city: r.city,
    people: r.people,
    propertyAreaMarla: r.marla,
    coveredArea: Number((r.marla * 0.85).toFixed(2)),
    floors: r.floors,
    rooms: r.rooms,
    airConditioners: r.acs,
    airCoolers: r.coolers,
    refrigerators: r.fridges,
    ceilingFans: r.fans,
    waterPumps: r.pumps,
    electricHeaters: r.heaters,
    geysers: r.geysers,
    ups: r.ups,
    roomAreaSqft: 168,
    otherDevices: 1,
    wapdaConnection: r.meter_type,
    ownerRented: r.occupancy,
    meanUsageKw: r.lag_1h_kw,
    medianUsageKw: r.lag_24h_kw,
    p90UsageKw: r.lag_1h_kw * 2,
    maxUsageKw: 6,
    cleanHours: 0,
  };
  return {
    city: r.city,
    household: house,
    temperature: r.temp_c,
    humidity: r.humidity_pct,
    dew: Math.min(r.temp_c - (100 - r.humidity_pct) / 5, r.temp_c),
    precipitation: 0,
    windSpeed: r.wind_kmh,
    windDirection: 180,
    pressure: 1008,
    solarRadiation: r.solar_wm2,
    solarEnergy: Number((r.solar_wm2 * 0.0036).toFixed(3)),
    uvIndex: Math.min(11, Math.round(r.solar_wm2 / 100)),
    hour: r.hour,
    month: r.month,
    dayOfWeek: 2,
    usageLag1h: r.lag_1h_kw,
    usageLag2h: (r.lag_1h_kw + r.lag_24h_kw) / 2,
    usageLag3h: r.lag_24h_kw,
    usageLag24h: r.lag_24h_kw,
    usageLag48h: r.lag_24h_kw,
    usageLag168h: r.lag_24h_kw,
    usageRollMean24h: (r.lag_1h_kw + r.lag_24h_kw) / 2,
    usageRollStd24h: Math.max(Math.abs(r.lag_1h_kw - r.lag_24h_kw) * 0.5, 0.15),
    usageRollMean168h: r.lag_24h_kw,
  };
}

/** Inbuilt CSV editor + multi-row batch ML predictor executing purely in browser JS. */
export function BatchCsvPredictor() {
  const [track, setTrack] = React.useState<ModelTrack>("track_a");
  const [editorMode, setEditorMode] = React.useState<"table" | "csv">("table");
  const [csvText, setCsvText] = React.useState<string>(DEFAULT_SAMPLE_CSV);
  const [rows, setRows] = React.useState<BatchCsvRow[]>(() =>
    parseCsvText(DEFAULT_SAMPLE_CSV)
  );
  const [results, setResults] = React.useState<BatchPredictionResultRow[] | null>(
    null
  );
  const [loadedModels, setLoadedModels] = React.useState<
    Partial<Record<ModelTrack, CompiledLGBMModel>>
  >({});
  const [modelError, setModelError] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const lgbmModel = loadedModels[track] ?? null;
  const modelLoading = !lgbmModel && !modelError;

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

  const handleCsvTextChange = (nextText: string) => {
    setCsvText(nextText);
    setRows(parseCsvText(nextText));
    setResults(null);
  };

  const updateCell = <K extends keyof BatchCsvRow>(
    idx: number,
    key: K,
    val: BatchCsvRow[K]
  ) => {
    const updated = rows.map((r, i) => (i === idx ? { ...r, [key]: val } : r));
    setRows(updated);
    setCsvText(rowsToCsv(updated));
    setResults(null);
  };

  const addBlankRow = () => {
    const next: BatchCsvRow = {
      label: `Custom House ${rows.length + 1}`,
      city: "lahore",
      temp_c: 35,
      humidity_pct: 55,
      solar_wm2: 700,
      wind_kmh: 10,
      hour: 15,
      month: 6,
      marla: 10,
      floors: 2,
      rooms: 5,
      people: 5,
      acs: 2,
      fans: 6,
      coolers: 0,
      fridges: 1,
      heaters: 0,
      geysers: 1,
      pumps: 1,
      ups: 1,
      meter_type: "3_phase",
      occupancy: "owner",
      lag_1h_kw: 1.5,
      lag_24h_kw: 1.4,
    };
    const updated = [...rows, next];
    setRows(updated);
    setCsvText(rowsToCsv(updated));
    setResults(null);
  };

  const deleteRow = (idx: number) => {
    const updated = rows.filter((_, i) => i !== idx);
    setRows(updated);
    setCsvText(rowsToCsv(updated));
    setResults(null);
  };

  const resetDefaults = () => {
    setCsvText(DEFAULT_SAMPLE_CSV);
    setRows(parseCsvText(DEFAULT_SAMPLE_CSV));
    setResults(null);
    toast.success("Loaded 5 benchmark sample rows");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    handleCsvTextChange(text);
    toast.success(`Loaded ${file.name}`);
    e.target.value = "";
  };

  const runBatchPredictions = () => {
    if (!lgbmModel) {
      toast.error("Model is still loading. Please wait a moment.");
      return;
    }
    if (rows.length === 0) {
      toast.error("Add or paste at least one valid CSV row first.");
      return;
    }
    const out: BatchPredictionResultRow[] = rows.map((r) => {
      const inp = rowToPredictionInputs(r);
      const res = predictBoth(track, inp, lgbmModel);
      const curve = simulate24HourCurve(track, inp, lgbmModel);
      const dailyUnits = curve.reduce((s, p) => s + p.lgbmKw, 0);
      return {
        ...r,
        lgbmNowKw: res.lgbmKw,
        linearNowKw: res.linearKw,
        dailyUnits,
        monthlyUnits: dailyUnits * 30,
      };
    });
    setResults(out);
    toast.success(`Predicted ${out.length} test cases using LightGBM + Ridge`);
  };

  const downloadResultsCsv = () => {
    if (!results) return;
    const hdr = [
      ...CSV_HEADERS,
      "lgbm_now_kw",
      "linear_now_kw",
      "daily_units_kwh",
      "monthly_units_kwh",
      "algorithm",
    ].join(",");
    const algo =
      track === "track_a"
        ? "LightGBM_Monotone_UserHouse_TrackA"
        : "LightGBM_Monotone_UserHouse_TrackB";
    const lines = results.map((r) =>
      [
        ...CSV_HEADERS.map((h) => String(r[h])),
        r.lgbmNowKw.toFixed(4),
        r.linearNowKw.toFixed(4),
        r.dailyUnits.toFixed(2),
        Math.round(r.monthlyUnits),
        algo,
      ].join(",")
    );
    const blob = new Blob([[hdr, ...lines].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rewdp_batch_predictions_${track}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Algorithm Explanation Banner */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Cpu className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[13px] font-semibold text-foreground">
              Active Batch Algorithm:{" "}
              <span className="text-primary">
                LightGBM Regressor (Monotone GBDT · 750 Trees)
              </span>{" "}
              + Ridge Linear Baseline
            </p>
            <p className="text-xs text-muted-foreground">
              {track === "track_a"
                ? "House + Weather mode (cold-start: uses house, appliances & weather only; ignores lag_1h_kw / lag_24h_kw — switch to '+ Recent Usage' to include them)."
                : "House + Weather + Recent Usage mode (uses lag_1h_kw & lag_24h_kw meter anchors for highest accuracy)."}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge tone="success">
            <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" />
            {lgbmModel ? `${lgbmModel.trees.length} Trees Loaded` : "Loading..."}
          </StatusBadge>
          <StatusBadge tone="info">Pure JS Inference</StatusBadge>
        </div>
      </div>

      {modelError ? (
        <ErrorBanner tone="danger" title="Model Error" message={modelError} />
      ) : null}

      {/* CSV Editor Card */}
      <Card>
        <CardHeader className="flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4 text-primary" aria-hidden="true" />
              Inbuilt Batch CSV Editor ({rows.length} Test Samples)
            </CardTitle>
            <CardDescription>
              Edit values directly in the table, or switch to Raw CSV mode to paste multiple rows at once.
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <GlassSegmented
              ariaLabel="Batch editor view"
              layoutId="batch-editor-view"
              size="sm"
              value={editorMode}
              onChange={(v) => setEditorMode(v as "table" | "csv")}
              options={[
                { value: "table", label: "Table Editor" },
                { value: "csv", label: "Paste Raw CSV" },
              ]}
            />
            <GlassSegmented
              ariaLabel="Batch prediction mode"
              layoutId="batch-track-thumb"
              size="sm"
              value={track}
              onChange={(v) => {
                setTrack(v as ModelTrack);
                setResults(null);
              }}
              options={[
                { value: "track_a", label: "House + Weather" },
                { value: "track_b", label: "+ Recent Usage" },
              ]}
            />
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={addBlankRow}>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Row
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={resetDefaults}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Load 5 Sample Cases
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                Import CSV File
              </Button>
            </div>

            <Button
              type="button"
              variant="primary"
              size="md"
              disabled={modelLoading || !lgbmModel || rows.length === 0}
              onClick={runBatchPredictions}
              className="font-semibold shadow-md"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              Run Batch Prediction ({rows.length} Rows)
            </Button>
          </div>

          {/* Labeled Columns Guide */}
          <div className="glass-inset rounded-xl px-3 py-2 text-[11px] text-muted-foreground">
            <span className="font-semibold text-foreground">CSV Labels: </span>
            <span className="font-mono">
              label, city, temp_c, humidity_pct, solar_wm2, wind_kmh, hour, month, marla, floors, rooms, people, acs, fans, coolers, fridges, heaters, geysers, pumps, ups, meter_type, occupancy, lag_1h_kw, lag_24h_kw
            </span>
          </div>

          {editorMode === "csv" ? (
            <textarea
              value={csvText}
              onChange={(e) => handleCsvTextChange(e.target.value)}
              rows={9}
              aria-label="Paste CSV rows"
              spellCheck={false}
              className="glass-inset w-full rounded-2xl p-3 font-mono text-xs leading-relaxed text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-border">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-muted/60 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="px-2.5 py-2">Label</th>
                    <th className="px-2 py-2">City</th>
                    <th className="px-2 py-2">Temp °C</th>
                    <th className="px-2 py-2">Hum %</th>
                    <th className="px-2 py-2">Hr</th>
                    <th className="px-2 py-2">Mo</th>
                    <th className="px-2 py-2">Marla</th>
                    <th className="px-2 py-2">Rooms</th>
                    <th className="px-2 py-2">People</th>
                    <th className="px-2 py-2">ACs</th>
                    <th className="px-2 py-2">Fans</th>
                    <th className="px-2 py-2">Heaters</th>
                    <th className="px-2 py-2">Meter</th>
                    {track === "track_b" ? (
                      <>
                        <th className="px-2 py-2">Lag 1h</th>
                        <th className="px-2 py-2">Lag 24h</th>
                      </>
                    ) : null}
                    <th className="px-2 py-2 text-right">Del</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border font-mono">
                  {rows.map((r, idx) => (
                    <tr key={idx} className="hover:bg-white/40 dark:hover:bg-white/[0.04]">
                      <td className="px-2 py-1.5">
                        <input
                          type="text"
                          value={r.label}
                          onChange={(e) => updateCell(idx, "label", e.target.value)}
                          className="w-36 rounded-lg border border-border bg-white/70 px-2 py-1 font-sans text-xs text-foreground dark:bg-white/[0.06]"
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <select
                          value={r.city}
                          onChange={(e) => updateCell(idx, "city", e.target.value as CityId)}
                          className="rounded-lg border border-border bg-white/70 px-1.5 py-1 text-xs text-foreground dark:bg-slate-900"
                        >
                          <option value="islamabad">islamabad</option>
                          <option value="karachi">karachi</option>
                          <option value="lahore">lahore</option>
                          <option value="multan">multan</option>
                          <option value="peshawar">peshawar</option>
                          <option value="skardu">skardu</option>
                        </select>
                      </td>
                      <NumCell value={r.temp_c} onChange={(v) => updateCell(idx, "temp_c", v)} />
                      <NumCell value={r.humidity_pct} onChange={(v) => updateCell(idx, "humidity_pct", v)} />
                      <NumCell value={r.hour} onChange={(v) => updateCell(idx, "hour", v)} />
                      <NumCell value={r.month} onChange={(v) => updateCell(idx, "month", v)} />
                      <NumCell value={r.marla} onChange={(v) => updateCell(idx, "marla", v)} />
                      <NumCell value={r.rooms} onChange={(v) => updateCell(idx, "rooms", v)} />
                      <NumCell value={r.people} onChange={(v) => updateCell(idx, "people", v)} />
                      <NumCell value={r.acs} onChange={(v) => updateCell(idx, "acs", v)} />
                      <NumCell value={r.fans} onChange={(v) => updateCell(idx, "fans", v)} />
                      <NumCell value={r.heaters} onChange={(v) => updateCell(idx, "heaters", v)} />
                      <td className="px-2 py-1.5">
                        <select
                          value={r.meter_type}
                          onChange={(e) =>
                            updateCell(
                              idx,
                              "meter_type",
                              e.target.value as "1_phase" | "3_phase" | "net_meter"
                            )
                          }
                          className="rounded-lg border border-border bg-white/70 px-1.5 py-1 text-xs text-foreground dark:bg-slate-900"
                        >
                          <option value="1_phase">1_phase</option>
                          <option value="3_phase">3_phase</option>
                          <option value="net_meter">net_meter</option>
                        </select>
                      </td>
                      {track === "track_b" ? (
                        <>
                          <NumCell
                            step={0.05}
                            value={r.lag_1h_kw}
                            onChange={(v) => updateCell(idx, "lag_1h_kw", v)}
                          />
                          <NumCell
                            step={0.05}
                            value={r.lag_24h_kw}
                            onChange={(v) => updateCell(idx, "lag_24h_kw", v)}
                          />
                        </>
                      ) : null}
                      <td className="px-2 py-1.5 text-right">
                        <button
                          type="button"
                          onClick={() => deleteRow(idx)}
                          aria-label={`Remove row ${r.label}`}
                          className="rounded-lg p-1 text-muted-foreground hover:bg-rose-500/15 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {modelLoading ? (
        <LoadingState message="Loading compiled LightGBM model for batch testing..." />
      ) : results ? (
        <Card className="border-primary/40">
          <CardHeader className="flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Batch Prediction Results ({results.length} Test Cases)</CardTitle>
              <CardDescription>
                Algorithm used:{" "}
                <span className="font-semibold text-foreground">
                  LightGBM Monotone GBDT ({track === "track_a" ? "House + Weather" : "+ Recent Usage"})
                </span>{" "}
                compared against Ridge Linear Regression baseline.
              </CardDescription>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={downloadResultsCsv}>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export Results CSV
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-border bg-muted/60 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    <th className="px-4 py-2.5">Scenario Label</th>
                    <th className="px-4 py-2.5">City</th>
                    <th className="px-4 py-2.5 text-right">Temp / ACs</th>
                    <th className="px-4 py-2.5 text-right">LightGBM Now</th>
                    <th className="px-4 py-2.5 text-right">Linear Now</th>
                    <th className="px-4 py-2.5 text-right">Est. Daily</th>
                    <th className="px-4 py-2.5 text-right">Est. Monthly (30d)</th>
                    <th className="px-4 py-2.5">Algorithm</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border font-mono text-xs tabular-nums">
                  {results.map((r, i) => (
                    <tr key={i} className="hover:bg-white/45 dark:hover:bg-white/[0.04]">
                      <td className="px-4 py-2.5 font-sans font-semibold text-foreground">
                        {r.label}
                      </td>
                      <td className="px-4 py-2.5 font-sans capitalize text-muted-foreground">
                        {r.city}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        {r.temp_c}°C · {r.acs} AC
                      </td>
                      <td className="px-4 py-2.5 text-right font-bold text-primary">
                        {r.lgbmNowKw.toFixed(3)} kW
                      </td>
                      <td className="px-4 py-2.5 text-right text-muted-foreground">
                        {r.linearNowKw.toFixed(3)} kW
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold text-foreground">
                        {r.dailyUnits.toFixed(1)} Units
                      </td>
                      <td className="px-4 py-2.5 text-right font-bold text-emerald-600 dark:text-emerald-400">
                        ~{Math.round(r.monthlyUnits).toLocaleString()} Units
                      </td>
                      <td className="px-4 py-2.5 font-sans text-[11px] text-muted-foreground">
                        LightGBM ({track === "track_a" ? "Track A" : "Track B"})
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

function NumCell({
  value,
  step = 1,
  onChange,
}: {
  value: number;
  step?: number;
  onChange: (next: number) => void;
}) {
  return (
    <td className="px-1.5 py-1.5">
      <input
        type="number"
        step={step}
        value={value}
        onChange={(e) => {
          const n = Number(e.target.value);
          if (Number.isFinite(n)) onChange(n);
        }}
        className="w-14 rounded-lg border border-border bg-white/70 px-1.5 py-1 text-right text-xs text-foreground dark:bg-white/[0.06]"
      />
    </td>
  );
}
