# Project Context

**Last Audited:** 2026-11-13 (Updated after Next.js + AG-UI Frontend Boilerplate Setup)  
**Workspace Path:** `/home/shayan/Desktop/University Work/Assignments/Data_mining/semester_project/frontend`

## 1. Project Summary

This workspace is the **Next.js 16.4.6 frontend boilerplate** for the university Data Mining / Machine Learning semester project: **Residential Electricity Consumption Analysis and Prediction Using Weather Data (REWD-P)** across six Pakistani cities (**Islamabad, Karachi, Lahore, Multan, Peshawar, Skardu**).

Parent `semester_project/` layout:
- `frontend/` — Next.js App Router + TypeScript + Tailwind CSS v4 frontend boilerplate with Editorial Grid Telemetry design tokens and `@ag-ui/client` shared-state architecture.
- `backend/` — Sibling backend directory (currently **empty**; will host the backend API and AG-UI agent).
- `Ml-part/` — Python (`uv`, `>=3.15`) data mining & preprocessing workspace using the LUMS Energy Institute **REWD-P** dataset (`59` unique households, `74,736` hourly weather rows, `30,021,087` cleaned 1-minute energy rows, `metadata_ultimate.xlsx`, notebooks `01`–`19`).

## 2. Existing Technology Stack

| Area | Current State |
|---|---|
| Framework & Version | **Next.js `16.4.6`** (App Router, `cacheComponents: true`, `partialPrefetching: true`, Turbopack) |
| React Version | **`react@19.3.0`**, **`react-dom@19.3.0`** |
| Package Manager | **`bun@1.4.4`** (`bun.lock`) |
| Routing Structure | App Router (`src/app/`): `/`, `/explorer`, `/agent`, `/settings` |
| Entry Points | `src/app/layout.tsx`, `src/app/page.tsx`, `src/components/providers.tsx` |
| Styling & Tailwind | Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`), CSS semantic tokens in `src/app/globals.css`, `Plus Jakarta Sans` + `JetBrains Mono` (`next/font/google`) |
| UI Primitives | `@base-ui/react@1.9.0`, `cva`, `clsx`, `tailwind-merge`, `next-themes@0.4.6` |
| Specialist UI Libraries | `sonner@2.0.8` (toasts), `vaul@1.1.2` (drawers), `cmdk@1.1.1` (`⌘K` command menu), `@number-flow/react@0.6.2` (KPI transitions), `recharts@3.10.1` (charts), `lucide-react@1.72.0` (icons) |
| State & AG-UI Protocol | `zustand@5.1.0`, `@ag-ui/core@1.0.4`, `@ag-ui/client@1.0.4`, `fast-json-patch@3.1.1` |
| Backend Integration | `None` live yet (`../backend/` is empty); `HttpAgent` client configured for `NEXT_PUBLIC_AGUI_ENDPOINT` or runtime URL in `/settings` |
| Build & Lint Scripts | `bun run dev`, `bun run build`, `bun run start`, `bun run lint` (`eslint@9.39.5` + `eslint-config-next@16.4.6`) |
| Git Repository Status | `frontend/` is not initialized as a Git repository (`--disable-git` used during scaffold) |

## 3. Repository Structure

```text
frontend/
├── .agents/skills/pick-ui-library/   # Installed Phase 4 skill
├── docs/                             # Engineering documentation
├── public/                           # Next.js static assets
├── src/
│   ├── app/
│   │   ├── agent/page.tsx            # AG-UI Shared-State Workbench
│   │   ├── explorer/page.tsx         # REWD-P Dataset & Quality Audit Explorer
│   │   ├── settings/page.tsx         # Backend & Protocol Readiness
│   │   ├── globals.css               # Tailwind v4 + Editorial Grid Telemetry tokens
│   │   ├── layout.tsx                # RootLayout (Plus Jakarta Sans, JetBrains Mono)
│   │   └── page.tsx                  # Grid & Climate Overview
│   ├── components/
│   │   ├── features/                 # OverviewDashboard, DatasetExplorer, AguiWorkbench, ProtocolSettings
│   │   ├── shell/                    # AppShell, CommandPalette
│   │   ├── ui/                       # Button, StatusBadge, Card, Tabs, SimpleSelect, EmptyState/LoadingState/ErrorBanner
│   │   └── providers.tsx             # ThemeProvider, Tooltip.Provider, Toaster
│   ├── data/
│   │   └── rewdp-reference.ts        # Verified REWD-P audit baselines (from ../Ml-part/)
│   ├── lib/
│   │   ├── agui/                     # client.ts (HttpAgent), types.ts (RewdpSharedState + normalizer)
│   │   └── utils.ts                  # cn() helper
│   └── store/
│       └── agui-store.ts             # Zustand store for shared state, snapshots, RFC 6902 deltas, event log
├── next.config.ts
├── package.json
└── tsconfig.json
```

## 4. Known Constraints & Remaining Gaps

1. **Backend Pending (`../backend/`):** `../backend/` is still empty, so live AG-UI streaming, tool execution, and ML forecasts cannot be tested end-to-end yet.
2. **Automated Test Suite:** No unit/component test runner (e.g., Vitest/Playwright) has been configured yet; currently `lint` and `build` validate static types and compilation.
3. **Browser QA:** Live browser/viewport inspection has not yet been executed against a running `bun run dev` server.
