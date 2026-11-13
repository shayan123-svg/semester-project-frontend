# Component Registry

**Status:** Phase 7 Liquid Glass retheme — motion, glass primitives, and geographic graphics registered.

> **Registry Rule:** Check this inventory before creating new components to avoid duplicating primitives or styles.

## Core UI Primitives (`src/components/ui/`)

| Component | Path | Source Library | Variants / Props | Usage Notes |
|---|---|---|---|---|
| `Button` | `src/components/ui/button.tsx` | Custom + `cva` | `variant`: `primary`, `secondary`, `outline`, `ghost`, `destructive`; `size`: `sm`, `md`, `lg`, `icon`; `isLoading` | Standard button across all routes |
| `StatusBadge` | `src/components/ui/badge.tsx` | Custom + `cva` | `tone`: `neutral`, `primary`, `success`, `warning`, `danger`, `info`; `dot` | AG-UI connection status, tool status, audit flags |
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent` | `src/components/ui/card.tsx` | Custom | Standard HTML div/heading props | Translucent liquid-glass panels (`.glass-panel`, 20px radius, specular highlight, hover lift) |
| `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` | `src/components/ui/tabs.tsx` | `@base-ui/react/tabs` | Base UI Tabs props | Accessible glass-pill tabbed panels (e.g., Workbench Inspector) |
| `SimpleSelect` | `src/components/ui/select.tsx` | `@base-ui/react/select` | `value`, `onValueChange`, `options`, `ariaLabel` | Glass-pill dropdown with frosted popup |
| `GlassSegmented` | `src/components/ui/glass-segmented.tsx` | `motion/react` | `options`, `value`, `onChange`, `ariaLabel`, `layoutId`, optional per-option `color` dot | iOS-style segmented control with spring-sliding frosted thumb (`layoutId` must be unique per instance) |
| `EmptyState`, `LoadingState`, `ErrorBanner` | `src/components/ui/state-views.tsx` | Custom + `lucide-react` + `motion/react` | `title`, `description`/`message`, `action`, `tone` | Explicit empty, loading, and error states (banner animates in) |

## Application Shell (`src/components/shell/` & `src/components/providers.tsx`)

| Component | Path | Source Library | Usage Notes |
|---|---|---|---|
| `Providers` | `src/components/providers.tsx` | `next-themes`, `@base-ui/react/tooltip`, `sonner` | Wraps `RootLayout` with theme context, tooltips, and toast container |
| `AppShell` | `src/components/shell/app-shell.tsx` | `vaul`, `next-themes`, `lucide-react` | Collapsible desktop sidebar, mobile Vaul drawer, top utility bar |
| `CommandPalette` | `src/components/shell/command-palette.tsx` | `@base-ui/react/dialog`, `cmdk` | `⌘K` / `Ctrl+K` quick jump across routes, 6 cities, and theme/state actions |

## Feature Modules (`src/components/features/`)

| Component | Path | Source Library | Usage Notes |
|---|---|---|---|
| `OverviewDashboard` | `src/components/features/overview-dashboard.tsx` | `recharts`, `@number-flow/react`, `sonner`, `motion/react`, `GlassSegmented` | 6-city meteorological bar chart, dynamic KPIs with staggered spring entrance, glass segmented city scope |
| `PakistanCityMap`, `CityEnergyStrip`, `GeographySection`, `ZoneIcon` | `src/components/features/pakistan-map.tsx` | `motion/react`, `lucide-react`, `sonner` | Interactive stylized Pakistan map (6 city nodes, pulsing selection), per-city climate/demand cards with zone icons & relative-demand bars. Stylized outline is decorative, not survey-accurate |
| `DatasetExplorer` | `src/components/features/dataset-explorer.tsx` | `vaul`, `sonner`, `motion/react`, `ZoneIcon` | Searchable REWD-P city & data-quality table (animated rows, zone icon badges) with glass Vaul detail drawer |
| `AguiWorkbench` | `src/components/features/agui-workbench.tsx` | `@ag-ui/client`, `sonner`, `motion/react` | Real `HttpAgent` stream UI, HITL approval, glass message bubbles, animated event log |
| `ProtocolSettings` | `src/components/features/protocol-settings.tsx` | `sonner` | Endpoint URL config, live HTTP `OPTIONS` probe, SDK readiness readout |
