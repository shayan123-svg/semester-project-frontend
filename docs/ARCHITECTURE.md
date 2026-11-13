# Architecture

**Status:** Frontend Boilerplate Implemented (Next.js 16.4.6 App Router + `@ag-ui/client` Shared State)

## 1. High-Level Layers

```text
App Router Pages (src/app/*/page.tsx)
   ↓
Feature Modules (src/components/features/*) + Global Shell (src/components/shell/*)
   ↓
Zustand Shared-State Store (src/store/agui-store.ts)
   ↓
AG-UI Protocol Adapter (src/lib/agui/client.ts, types.ts)  ←→  ../backend/ (Pending)
```

## 2. Routing (`src/app/`)

- `/` (`src/app/page.tsx`) — **OverviewDashboard**: 6-city meteorological comparison chart (`Recharts`), dynamic city KPIs (`NumberFlow`), and shared-state city selector.
- `/explorer` (`src/app/explorer/page.tsx`) — **DatasetExplorer**: Searchable REWD-P city & data-quality audit table with `vaul` contextual drawer.
- `/agent` (`src/app/agent/page.tsx`) — **AguiWorkbench**: `HttpAgent` prompt runner, streaming message thread, tool-call indicators, HITL interrupt approval/rejection card, live `RewdpSharedState` JSON/control inspector, RFC 6902 delta diff preview, and protocol event log.
- `/settings` (`src/app/settings/page.tsx`) — **ProtocolSettings**: Runtime & env endpoint configuration (`NEXT_PUBLIC_AGUI_ENDPOINT`), live `fetch` reachability probe, and installed SDK readout.

## 3. State Management & AG-UI Shared-State Sync

- **Store (`src/store/agui-store.ts`):** Uses `zustand` to hold `sharedState` (`RewdpSharedState`), `stateRevision`, `lastDeltaOps`, `connectionStatus`, `endpointUrl`, `threadId`, `activeRunId`, `messages`, `streamingTextBuffer`, `activeToolCalls`, `pendingInterrupt`, `eventLog`, and `lastError`.
- **Snapshot & Delta Handling:**
  - `STATE_SNAPSHOT`: `applyStateSnapshot` validates via `normalizeSharedState()` and replaces `sharedState`.
  - `STATE_DELTA`: `applyStateDelta` applies RFC 6902 JSON Patch operations via `fast-json-patch` (`applyPatch` on a deep clone) with boundary error recovery so malformed deltas cannot corrupt UI state.
  - Local UI mutations (`updateSharedStateLocal`) compute `compare(current, next)` RFC 6902 ops for developer inspection and send the updated `initialState` on the next `HttpAgent.runAgent()` call.

## 4. AG-UI Client Adapter (`src/lib/agui/client.ts`)

- Uses `HttpAgent` from `@ag-ui/client@1.0.4` and `EventType` / `Message` / `ResumeEntry` from `@ag-ui/core@1.0.4`.
- Subscribes to run lifecycle (`RUN_STARTED`, `RUN_FINISHED` including `interrupt` and `cancelled`, `RUN_ERROR`), steps (`STEP_STARTED`, `STEP_FINISHED`), streaming messages (`TEXT_MESSAGE_CONTENT`/`END`, `onMessagesChanged`), tools (`TOOL_CALL_START`/`END`/`RESULT`), activity snapshots (`ACTIVITY_SNAPSHOT`), and state sync (`STATE_SNAPSHOT`, `STATE_DELTA`).
- Refuses to simulate fake backend runs when `endpointUrl` is unconfigured (`throw new Error(...)` + warning banner).
- Supports `abortActiveAguiRun()` via `agent.abortRun()` and `resumeAguiInterrupt()` for human-in-the-loop approval flows.

## 5. Next.js 16 Conventions Followed

- `next.config.ts` retains `cacheComponents: true` and `partialPrefetching: true`.
- `RootLayout` uses `LayoutProps<"/">` and `next/font/google` (`Plus Jakarta Sans`, `JetBrains Mono`).
- Hydration-safe theme button uses `React.useSyncExternalStore` rather than `setState` inside `useEffect`.
