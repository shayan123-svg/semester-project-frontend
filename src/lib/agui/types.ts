import type { Interrupt, Message } from "@ag-ui/core";
import type { CityId, WeatherVariable } from "@/data/rewdp-reference";

export type AggregationGranularity = "hourly" | "daily";

export type ModelCandidate = "baseline_ridge" | "random_forest" | "gradient_boosted";

/**
 * Shared state contract synchronized between the Next.js frontend and the
 * upcoming `../backend/` AG-UI agent via `STATE_SNAPSHOT` and `STATE_DELTA`.
 */
export interface RewdpSharedState {
  selectedCity: "all" | CityId;
  selectedHouseholdId: string | null;
  dateRange: {
    start: string;
    end: string;
  };
  activeVariables: WeatherVariable[];
  aggregationGranularity: AggregationGranularity;
  modelComparisonMode: ModelCandidate;
  qualityFilter: {
    excludeFlaggedSpikes: boolean;
    minHourlyCompletenessPct: number;
  };
  agentAnnotations: Array<{
    id: string;
    city?: CityId;
    title: string;
    summary: string;
    timestamp: string;
  }>;
}

export const INITIAL_REWDP_SHARED_STATE: RewdpSharedState = {
  selectedCity: "all",
  selectedHouseholdId: null,
  dateRange: {
    start: "2023-07-01",
    end: "2024-11-30",
  },
  activeVariables: ["temperature", "humidity", "solar_radiation"],
  aggregationGranularity: "hourly",
  modelComparisonMode: "gradient_boosted",
  qualityFilter: {
    excludeFlaggedSpikes: false,
    minHourlyCompletenessPct: 85,
  },
  agentAnnotations: [],
};

export type AguiConnectionStatus =
  | "unconfigured"
  | "idle"
  | "connecting"
  | "streaming"
  | "interrupted"
  | "error";

export interface AguiEventLogEntry {
  id: string;
  timestamp: string;
  category: "lifecycle" | "state" | "message" | "tool" | "activity" | "error";
  eventType: string;
  summary: string;
}

export interface AguiToolCallState {
  id: string;
  name: string;
  status: "running" | "completed";
  argsPreview?: string;
  resultPreview?: string;
}

export interface AguiPendingInterrupt {
  interrupts: Interrupt[];
  receivedAt: string;
}

export type AguiMessage = Message;

const VALID_CITIES = new Set<string>([
  "all",
  "islamabad",
  "karachi",
  "lahore",
  "multan",
  "peshawar",
  "skardu",
]);

/**
 * Normalize an incoming snapshot or patched object at the protocol boundary so
 * partial/malformed payloads cannot crash UI components.
 */
export function normalizeSharedState(raw: unknown): RewdpSharedState {
  if (!raw || typeof raw !== "object") {
    return INITIAL_REWDP_SHARED_STATE;
  }

  const candidate = raw as Partial<RewdpSharedState>;
  const selectedCity =
    typeof candidate.selectedCity === "string" && VALID_CITIES.has(candidate.selectedCity)
      ? candidate.selectedCity
      : INITIAL_REWDP_SHARED_STATE.selectedCity;

  return {
    selectedCity,
    selectedHouseholdId:
      typeof candidate.selectedHouseholdId === "string" || candidate.selectedHouseholdId === null
        ? candidate.selectedHouseholdId
        : null,
    dateRange: {
      start:
        typeof candidate.dateRange?.start === "string"
          ? candidate.dateRange.start
          : INITIAL_REWDP_SHARED_STATE.dateRange.start,
      end:
        typeof candidate.dateRange?.end === "string"
          ? candidate.dateRange.end
          : INITIAL_REWDP_SHARED_STATE.dateRange.end,
    },
    activeVariables: Array.isArray(candidate.activeVariables)
      ? candidate.activeVariables
      : INITIAL_REWDP_SHARED_STATE.activeVariables,
    aggregationGranularity:
      candidate.aggregationGranularity === "daily" ? "daily" : "hourly",
    modelComparisonMode:
      candidate.modelComparisonMode === "baseline_ridge" ||
      candidate.modelComparisonMode === "random_forest" ||
      candidate.modelComparisonMode === "gradient_boosted"
        ? candidate.modelComparisonMode
        : INITIAL_REWDP_SHARED_STATE.modelComparisonMode,
    qualityFilter: {
      excludeFlaggedSpikes:
        typeof candidate.qualityFilter?.excludeFlaggedSpikes === "boolean"
          ? candidate.qualityFilter.excludeFlaggedSpikes
          : INITIAL_REWDP_SHARED_STATE.qualityFilter.excludeFlaggedSpikes,
      minHourlyCompletenessPct:
        typeof candidate.qualityFilter?.minHourlyCompletenessPct === "number"
          ? Math.max(0, Math.min(100, candidate.qualityFilter.minHourlyCompletenessPct))
          : INITIAL_REWDP_SHARED_STATE.qualityFilter.minHourlyCompletenessPct,
    },
    agentAnnotations: Array.isArray(candidate.agentAnnotations)
      ? candidate.agentAnnotations
      : [],
  };
}
