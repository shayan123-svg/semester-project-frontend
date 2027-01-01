import compiledJson from "@/data/compiled-ml-results.json";
import householdsJson from "@/data/households-catalog.json";
import type { CityId } from "@/data/rewdp-reference";
import type { HouseholdProfile } from "@/lib/ml/features";

export interface CleaningAudit {
  raw_hourly_rows: number;
  cleaned_hourly_rows: number;
  removed_dead_streak_rows: number;
  removed_dead_streak_pct: number;
  dead_streak_threshold_kw: number;
  dead_streak_min_hours: number;
  dead_rows_removed_by_city: Record<CityId, number>;
  weather_pressure_glitches_repaired: number;
  weather_dew_gt_temp_repaired: number;
  metadata_audit: {
    houses: number;
    initial_total_nulls: number;
    house13_people_fixed: number;
    remaining_nulls_in_selected_cols: number;
  };
  raw_target_mean_kw: number;
  clean_target_mean_kw: number;
  clean_target_median_kw: number;
  clean_target_std_kw: number;
  nsample_rows: number;
  nsample_train_rows: number;
  nsample_test_rows: number;
}

export interface CityCleanSummary {
  city: CityId;
  clean_rows: number;
  mean_usage_kw: number;
  median_usage_kw: number;
  mean_temp_c: number;
  mean_humidity_pct: number;
  mean_pressure_hpa: number;
  mean_wind_kmh: number;
  mean_solar_wm2: number;
}

export interface ModelMetricRow {
  Split: string;
  Track: string;
  Model: string;
  Family: string;
  Train_Time_s: number;
  Train_MAE: number | string;
  Train_RMSE: number | string;
  Train_R2: number | string;
  Train_MedAE: number | string;
  Train_Peak_MAE: number | string;
  Test_MAE: number;
  Test_RMSE: number;
  Test_R2: number;
  Test_MedAE: number;
  Test_Peak_MAE: number;
}

export interface CvSummaryRow {
  track: string;
  model: string;
  maeMean: number;
  maeStd: number;
  rmseMean: number;
  rmseStd: number;
  r2Mean: number;
  r2Std: number;
  medaeMean: number;
}

export interface CityMetricRow {
  Split: string;
  Track: string;
  City: CityId;
  Model: string;
  Test_Rows: number;
  MAE: number;
  RMSE: number;
  R2: number;
  MedAE: number;
  Peak_MAE: number;
}

export interface FeatureImportanceRow {
  Feature: string;
  LGBM_Split_Share: number;
  XGB_Gain_Share: number;
  Mean_Share: number;
  Track: string;
}

export interface CompiledMLResults {
  audit: CleaningAudit;
  citySummary: CityCleanSummary[];
  modelComparison: ModelMetricRow[];
  cvSummary: CvSummaryRow[];
  cityMetrics: CityMetricRow[];
  featureImportance: FeatureImportanceRow[];
}

export const COMPILED_ML_RESULTS = compiledJson as CompiledMLResults;
export const HOUSEHOLDS_CATALOG = householdsJson as HouseholdProfile[];
