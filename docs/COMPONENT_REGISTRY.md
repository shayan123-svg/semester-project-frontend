# Component Registry

**Status:** Phase 3 & Phase 6 Boilerplate Components Implemented and Build/Lint Verified.

> **Registry Rule:** Check this inventory before creating new components to avoid duplicating primitives or styles.

## Core UI Primitives (`src/components/ui/`)

| Component | Path | Source Library | Variants / Props | Usage Notes |
|---|---|---|---|---|
| `Button` | `src/components/ui/button.tsx` | Custom + `cva` | `variant`: `primary`, `secondary`, `outline`, `ghost`, `destructive`; `size`: `sm`, `md`, `lg`, `icon`; `isLoading` | Standard button across all routes |
| `StatusBadge` | `src/components/ui/badge.tsx` | Custom + `cva` | `tone`: `neutral`, `primary`, `success`, `warning`, `danger`, `info`; `dot` | AG-UI connection status, tool status, audit flags |
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent` | `src/components/ui/card.tsx` | Custom | Standard HTML div/heading props | `1px` hairline-bordered instrument panels |
| `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` | `src/components/ui/tabs.tsx` | `@base-ui/react/tabs` | Base UI Tabs props | Accessible tabbed panels (e.g., Workbench Inspector) |
| `SimpleSelect` | `src/components/ui/select.tsx` | `@base-ui/react/select` | `value`, `onValueChange`, `options`, `ariaLabel` | Accessible dropdown selector |
| `EmptyState`, `LoadingState`, `ErrorBanner` | `src/components/ui/state-views.tsx` | Custom + `lucide-react` | `title`, `description`/`message`, `action`, `tone` | Explicit empty, loading, and error states |

## Application Shell (`src/components/shell/` & `src/components/providers.tsx`)

| Component | Path | Source Library | Usage Notes |
|---|---|---|---|
| `Providers` | `src/components/providers.tsx` | `next-themes`, `@base-ui/react/tooltip`, `sonner` | Wraps `RootLayout` with theme context, tooltips, and toast container |
| `AppShell` | `src/components/shell/app-shell.tsx` | `vaul`, `next-themes`, `lucide-react` | Collapsible desktop sidebar, mobile Vaul drawer, top utility bar |
| `CommandPalette` | `src/components/shell/command-palette.tsx` | `@base-ui/react/dialog`, `cmdk` | `⌘K` / `Ctrl+K` quick jump across routes, 6 cities, and theme/state actions |

## Feature Modules (`src/components/features/`)

| Component | Path | Source Library | Usage Notes |
|---|---|---|---|
| `OverviewDashboard` | `src/components/features/overview-dashboard.tsx` | `recharts`, `@number-flow/react`, `sonner` | 6-city meteorological bar chart, dynamic KPIs, shared-state city selector |
| `DatasetExplorer` | `src/components/features/dataset-explorer.tsx` | `vaul`, `sonner` | Searchable REWD-P city & data-quality table with Vaul detail drawer |
| `AguiWorkbench` | `src/components/features/agui-workbench.tsx` | `@ag-ui/client`, `sonner` | Real `HttpAgent` stream UI, HITL approval, shared-state JSON & delta inspector |
| `ProtocolSettings` | `src/components/features/protocol-settings.tsx` | `sonner` | Endpoint URL config, live HTTP `OPTIONS` probe, SDK readiness readout |
