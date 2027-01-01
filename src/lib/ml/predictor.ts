import userHouseLinearJson from "@/data/user-house-linear.json";
import { buildFeatureMap, type FeatureMap, type PredictionInputs } from "@/lib/ml/features";

export type ModelTrack = "track_a" | "track_b";

/** Compact tree node: leaf is number; split is [featIdx, threshold, isCat(0|1), defaultLeft(0|1), left, right]. */
export type CompactTreeNode =
  | number
  | [number, number | string, 0 | 1, 0 | 1, CompactTreeNode, CompactTreeNode];

export interface CompiledLGBMModel {
  feature_names: string[];
  categorical_features: string[];
  pandas_categorical: string[][];
  trees: CompactTreeNode[];
}

interface LinearBaselineSpec {
  intercept: number;
  coef: number[];
  feature_names: string[];
  num_cols: string[];
  num_medians: number[];
  num_means: number[];
  num_scales: number[];
  pass_cols: string[];
  cat_cols: string[];
  cat_categories: string[][];
  cat_drop_idx: number[];
}

const LINEAR_BASELINES = userHouseLinearJson as Record<ModelTrack, LinearBaselineSpec>;

const MODEL_CACHE: Partial<Record<ModelTrack, CompiledLGBMModel>> = {};

/** Fetch and cache a compiled User-House LightGBM JSON model from `/models/` in the browser. */
export async function loadCompiledLGBM(track: ModelTrack): Promise<CompiledLGBMModel> {
  const cached = MODEL_CACHE[track];
  if (cached) return cached;

  const url =
    track === "track_a"
      ? "/models/user_house_track_a_lgbm.json"
      : "/models/user_house_track_b_lgbm.json";
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to load compiled model ${url}: HTTP ${res.status}`);
  }
  const parsed = (await res.json()) as CompiledLGBMModel;
  MODEL_CACHE[track] = parsed;
  return parsed;
}

/** Pre-index categorical value -> integer bin and resolve LightGBM feature names to FeatureMap keys. */
function buildInputVector(
  featureMap: FeatureMap,
  model: CompiledLGBMModel
): Array<number> {
  // Normalize spaces -> underscores for lookup parity with LightGBM dump_model()
  const normalizedMap: Record<string, number | string> = {};
  for (const [k, v] of Object.entries(featureMap)) {
    normalizedMap[k] = v;
    normalizedMap[k.replace(/ /g, "_")] = v;
  }

  // Map last 4 categorical columns to their pandas_categorical list index
  const catStartIdx = model.feature_names.length - model.pandas_categorical.length;
  const vec = new Array<number>(model.feature_names.length);

  for (let i = 0; i < model.feature_names.length; i++) {
    const fname = model.feature_names[i];
    const raw = normalizedMap[fname];
    if (i >= catStartIdx) {
      const catGroup = model.pandas_categorical[i - catStartIdx];
      const strVal = raw === undefined || raw === null ? "missing" : String(raw);
      const idx = catGroup.indexOf(strVal);
      vec[i] = idx >= 0 ? idx : -1;
    } else {
      const num = typeof raw === "number" ? raw : Number(raw);
      vec[i] = Number.isFinite(num) ? num : Number.NaN;
    }
  }
  return vec;
}

function evalTree(
  node: CompactTreeNode,
  vec: number[],
  catSetsCache: Map<string, Set<number>>
): number {
  let cur: CompactTreeNode = node;
  while (typeof cur !== "number") {
    const [featIdx, threshold, isCat, defaultLeft, left, right] = cur;
    const val = vec[featIdx];

    if (Number.isNaN(val)) {
      cur = defaultLeft === 1 ? left : right;
      continue;
    }

    if (isCat === 1) {
      if (val < 0) {
        cur = right;
        continue;
      }
      const key = `${featIdx}:${String(threshold)}`;
      let allowed = catSetsCache.get(key);
      if (!allowed) {
        allowed = new Set(
          String(threshold)
            .split("||")
            .map((s) => Number.parseInt(s, 10))
        );
        catSetsCache.set(key, allowed);
      }
      cur = allowed.has(val) ? left : right;
    } else {
      cur = val <= (threshold as number) ? left : right;
    }
  }
  return cur;
}

/** Pure-JS LightGBM inference (sums leaf outputs across all boosted trees, clamped >= 0). */
export function predictLightGBMFromMap(
  model: CompiledLGBMModel,
  featureMap: FeatureMap
): number {
  const vec = buildInputVector(featureMap, model);
  const catSetsCache = new Map<string, Set<number>>();
  let total = 0.0;
  for (let i = 0; i < model.trees.length; i++) {
    total += evalTree(model.trees[i], vec, catSetsCache);
  }
  return Math.max(0.0, total);
}

/** Pure-JS exact Ridge / Linear Regression baseline prediction. */
export function predictLinearFromMap(
  track: ModelTrack,
  featureMap: FeatureMap
): number {
  const spec = LINEAR_BASELINES[track];
  let sum = spec.intercept;
  let coefIdx = 0;

  // 1. Standardized numerical columns
  for (let i = 0; i < spec.num_cols.length; i++) {
    const col = spec.num_cols[i];
    const raw = featureMap[col];
    const num = typeof raw === "number" ? raw : Number(raw);
    const val = Number.isFinite(num) ? num : spec.num_medians[i];
    const z = (val - spec.num_means[i]) / spec.num_scales[i];
    sum += z * spec.coef[coefIdx++];
  }

  // 2. Passthrough cyclical & time columns
  for (let i = 0; i < spec.pass_cols.length; i++) {
    const col = spec.pass_cols[i];
    const num = Number(featureMap[col] ?? 0);
    sum += (Number.isFinite(num) ? num : 0) * spec.coef[coefIdx++];
  }

  // 3. One-hot encoded categorical columns (drop='first')
  for (let c = 0; c < spec.cat_cols.length; c++) {
    const col = spec.cat_cols[c];
    const val = String(featureMap[col] ?? "");
    const cats = spec.cat_categories[c];
    const dropIdx = spec.cat_drop_idx[c];
    for (let k = 0; k < cats.length; k++) {
      if (k === dropIdx) continue;
      if (val === cats[k]) {
        sum += spec.coef[coefIdx];
      }
      coefIdx++;
    }
  }

  return Math.max(0.0, sum);
}

export interface DualPredictionResult {
  lgbmKw: number;
  linearKw: number;
  deltaKw: number;
  coolingDegreeHours: number;
  heatingDegreeHours: number;
  apparentTempC: number;
}

export function predictBoth(
  track: ModelTrack,
  input: PredictionInputs,
  lgbmModel: CompiledLGBMModel
): DualPredictionResult {
  const fmap = buildFeatureMap(input);
  const lgbmKw = predictLightGBMFromMap(lgbmModel, fmap);
  const linearKw = predictLinearFromMap(track, fmap);
  return {
    lgbmKw,
    linearKw,
    deltaKw: lgbmKw - linearKw,
    coolingDegreeHours: Number(fmap.cooling_degree_hours),
    heatingDegreeHours: Number(fmap.heating_degree_hours),
    apparentTempC: Number(fmap.apparent_temp),
  };
}

export interface HourlyCurvePoint {
  hour: number;
  label: string;
  tempC: number;
  lgbmKw: number;
  linearKw: number;
}

/** Simulates a full 24-hour diurnal curve around the user's selected weather & household. */
export function simulate24HourCurve(
  track: ModelTrack,
  baseInput: PredictionInputs,
  lgbmModel: CompiledLGBMModel
): HourlyCurvePoint[] {
  const points: HourlyCurvePoint[] = [];
  let rollingUsage = baseInput.usageLag1h ?? baseInput.household.meanUsageKw;

  for (let h = 0; h < 24; h++) {
    // Realistic diurnal temperature & solar swing around the selected midday/current values
    const diurnal = Math.sin(((h - 9) / 24) * 2 * Math.PI);
    const tempH = baseInput.temperature + diurnal * 4.2;
    const humH = Math.min(98, Math.max(15, baseInput.humidity - diurnal * 8));
    const solarFactor = h >= 6 && h <= 18 ? Math.sin(((h - 6) / 12) * Math.PI) : 0;
    const solarH = baseInput.solarRadiation > 0 ? baseInput.solarRadiation * solarFactor : 650 * solarFactor;
    const uvH = Math.round(solarH / 100);

    const stepInput: PredictionInputs = {
      ...baseInput,
      hour: h,
      temperature: Number(tempH.toFixed(2)),
      humidity: Number(humH.toFixed(1)),
      dew: Math.min(baseInput.dew, tempH),
      solarRadiation: Number(solarH.toFixed(1)),
      solarEnergy: Number((solarH * 0.0036).toFixed(3)),
      uvIndex: uvH,
      tempRollMean3h: Number((tempH - 0.5 * diurnal).toFixed(2)),
      tempRollMean24h: baseInput.temperature,
      humRollMean24h: baseInput.humidity,
      usageLag1h: rollingUsage,
    };

    const res = predictBoth(track, stepInput, lgbmModel);
    if (track === "track_b") {
      rollingUsage = res.lgbmKw;
    }
    points.push({
      hour: h,
      label: `${String(h).padStart(2, "0")}:00`,
      tempC: Number(tempH.toFixed(1)),
      lgbmKw: Number(res.lgbmKw.toFixed(3)),
      linearKw: Number(res.linearKw.toFixed(3)),
    });
  }
  return points;
}
