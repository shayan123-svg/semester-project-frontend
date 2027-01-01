"use client";

import { create } from "zustand";
import type { CityId } from "@/data/rewdp-reference";

export type ModelComparisonMode = "LightGBM" | "Linear Baseline" | "Stacked Ensemble";

interface AppState {
  selectedCity: "all" | CityId;
  aggregationGranularity: "hourly" | "daily";
  modelComparisonMode: ModelComparisonMode;
  setSelectedCity: (city: "all" | CityId) => void;
  setAggregationGranularity: (granularity: "hourly" | "daily") => void;
  setModelComparisonMode: (mode: ModelComparisonMode) => void;
  resetFilters: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  selectedCity: "all",
  aggregationGranularity: "hourly",
  modelComparisonMode: "LightGBM",
  setSelectedCity: (selectedCity) => set({ selectedCity }),
  setAggregationGranularity: (aggregationGranularity) =>
    set({ aggregationGranularity }),
  setModelComparisonMode: (modelComparisonMode) => set({ modelComparisonMode }),
  resetFilters: () =>
    set({
      selectedCity: "all",
      aggregationGranularity: "hourly",
      modelComparisonMode: "LightGBM",
    }),
}));
