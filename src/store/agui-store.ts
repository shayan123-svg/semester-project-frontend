"use client";

import { create } from "zustand";
import { applyPatch, compare, deepClone, type Operation } from "fast-json-patch";
import type { Message } from "@ag-ui/core";
import {
  INITIAL_REWDP_SHARED_STATE,
  normalizeSharedState,
  type AguiConnectionStatus,
  type AguiEventLogEntry,
  type AguiPendingInterrupt,
  type AguiToolCallState,
  type RewdpSharedState,
} from "@/lib/agui/types";

interface AguiStoreState {
  endpointUrl: string;
  threadId: string;
  activeRunId: string | null;
  connectionStatus: AguiConnectionStatus;
  sharedState: RewdpSharedState;
  stateRevision: number;
  lastDeltaOps: Operation[];
  messages: Message[];
  streamingTextBuffer: string;
  activeToolCalls: Record<string, AguiToolCallState>;
  pendingInterrupt: AguiPendingInterrupt | null;
  eventLog: AguiEventLogEntry[];
  lastError: string | null;

  setEndpointUrl: (url: string) => void;
  setConnectionStatus: (status: AguiConnectionStatus, error?: string | null) => void;
  setActiveRunId: (runId: string | null) => void;
  setMessages: (messages: Message[]) => void;
  setStreamingTextBuffer: (text: string) => void;
  setPendingInterrupt: (interrupt: AguiPendingInterrupt | null) => void;
  upsertToolCall: (toolCall: AguiToolCallState) => void;
  clearToolCalls: () => void;
  appendEventLog: (entry: Omit<AguiEventLogEntry, "id" | "timestamp">) => void;
  clearEventLog: () => void;

  /** Update shared state from user UI controls and compute RFC 6902 patch diff preview. */
  updateSharedStateLocal: (
    updater: Partial<RewdpSharedState> | ((prev: RewdpSharedState) => RewdpSharedState),
    sourceLabel?: string
  ) => void;

  /** Apply an authoritative AG-UI STATE_SNAPSHOT event. */
  applyStateSnapshot: (snapshot: unknown, eventLabel?: string) => void;

  /** Apply an incremental AG-UI STATE_DELTA event safely. */
  applyStateDelta: (operations: Operation[], eventLabel?: string) => void;

  resetSharedState: () => void;
}

const DEFAULT_ENDPOINT =
  typeof process !== "undefined" ? process.env.NEXT_PUBLIC_AGUI_ENDPOINT ?? "" : "";

function createThreadId(): string {
  return `rewdp-thread-${Math.random().toString(36).slice(2, 10)}`;
}

function makeLogEntry(
  entry: Omit<AguiEventLogEntry, "id" | "timestamp">
): AguiEventLogEntry {
  return {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
  };
}

export const useAguiStore = create<AguiStoreState>((set, get) => ({
  endpointUrl: DEFAULT_ENDPOINT,
  threadId: createThreadId(),
  activeRunId: null,
  connectionStatus: DEFAULT_ENDPOINT.trim() ? "idle" : "unconfigured",
  sharedState: INITIAL_REWDP_SHARED_STATE,
  stateRevision: 0,
  lastDeltaOps: [],
  messages: [],
  streamingTextBuffer: "",
  activeToolCalls: {},
  pendingInterrupt: null,
  eventLog: [],
  lastError: null,

  setEndpointUrl: (url) => {
    const trimmed = url.trim();
    set((state) => ({
      endpointUrl: trimmed,
      connectionStatus: trimmed ? "idle" : "unconfigured",
      lastError: null,
      eventLog: [
        makeLogEntry({
          category: "lifecycle",
          eventType: "CONFIG_UPDATED",
          summary: trimmed
            ? `AG-UI endpoint set to ${trimmed}`
            : "AG-UI endpoint cleared (unconfigured mode)",
        }),
        ...state.eventLog,
      ].slice(0, 60),
    }));
  },

  setConnectionStatus: (status, error = null) =>
    set({
      connectionStatus: status,
      lastError: error,
    }),

  setActiveRunId: (runId) => set({ activeRunId: runId }),

  setMessages: (messages) => set({ messages: [...messages] }),

  setStreamingTextBuffer: (text) => set({ streamingTextBuffer: text }),

  setPendingInterrupt: (interrupt) => set({ pendingInterrupt: interrupt }),

  upsertToolCall: (toolCall) =>
    set((state) => ({
      activeToolCalls: {
        ...state.activeToolCalls,
        [toolCall.id]: toolCall,
      },
    })),

  clearToolCalls: () => set({ activeToolCalls: {} }),

  appendEventLog: (entry) =>
    set((state) => ({
      eventLog: [makeLogEntry(entry), ...state.eventLog].slice(0, 60),
    })),

  clearEventLog: () => set({ eventLog: [] }),

  updateSharedStateLocal: (updater, sourceLabel = "UI control") => {
    const current = get().sharedState;
    const candidate =
      typeof updater === "function" ? updater(current) : { ...current, ...updater };
    const next = normalizeSharedState(candidate);
    const ops = compare(current, next);
    if (ops.length === 0) return;

    set((state) => ({
      sharedState: next,
      stateRevision: state.stateRevision + 1,
      lastDeltaOps: ops,
      eventLog: [
        makeLogEntry({
          category: "state",
          eventType: "LOCAL_STATE_UPDATE",
          summary: `${sourceLabel}: ${ops.map((op) => `${op.op} ${op.path}`).join(", ")}`,
        }),
        ...state.eventLog,
      ].slice(0, 60),
    }));
  },

  applyStateSnapshot: (snapshot, eventLabel = "STATE_SNAPSHOT") => {
    const next = normalizeSharedState(snapshot);
    set((state) => ({
      sharedState: next,
      stateRevision: state.stateRevision + 1,
      lastDeltaOps: [],
      eventLog: [
        makeLogEntry({
          category: "state",
          eventType: eventLabel,
          summary: `Full shared state snapshot synchronized (city=${next.selectedCity}, rev=${state.stateRevision + 1})`,
        }),
        ...state.eventLog,
      ].slice(0, 60),
    }));
  },

  applyStateDelta: (operations, eventLabel = "STATE_DELTA") => {
    if (!Array.isArray(operations) || operations.length === 0) return;
    const current = get().sharedState;
    try {
      const cloned = deepClone(current) as RewdpSharedState;
      const result = applyPatch(cloned, operations, true, false);
      const next = normalizeSharedState(result.newDocument);
      set((state) => ({
        sharedState: next,
        stateRevision: state.stateRevision + 1,
        lastDeltaOps: operations,
        eventLog: [
          makeLogEntry({
            category: "state",
            eventType: eventLabel,
            summary: `Applied ${operations.length} RFC 6902 patch op(s): ${operations
              .map((op) => `${op.op} ${op.path}`)
              .join(", ")}`,
          }),
          ...state.eventLog,
        ].slice(0, 60),
      }));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Malformed JSON Patch delta received";
      set((state) => ({
        lastError: message,
        eventLog: [
          makeLogEntry({
            category: "error",
            eventType: "DELTA_ERROR",
            summary: `Rejected malformed STATE_DELTA: ${message}`,
          }),
          ...state.eventLog,
        ].slice(0, 60),
      }));
    }
  },

  resetSharedState: () =>
    set((state) => ({
      sharedState: INITIAL_REWDP_SHARED_STATE,
      stateRevision: state.stateRevision + 1,
      lastDeltaOps: [],
      pendingInterrupt: null,
      eventLog: [
        makeLogEntry({
          category: "state",
          eventType: "STATE_RESET",
          summary: "Shared state reset to REWD-P baseline defaults",
        }),
        ...state.eventLog,
      ].slice(0, 60),
    })),
}));
