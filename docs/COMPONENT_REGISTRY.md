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
| `OverviewDashboard` | `src/components/features/overview-dashboard.tsx` | `recharts`, `@number-flow/react`, `sonner`, `motion/react`, `GlassSegmented` | 6-city meteorological bar chart with value labels, icon-badged KPIs, AG-UI context panel, glass segmented city scope |
| `OverviewHero` | `src/components/features/overview-hero.tsx` | `lucide-react`, `HeroSkyline` | Overview hero banner with icon tile, title, subtitle, and faded Faisal Mosque skyline illustration |
| `CityLandmarkScene`, `HeroSkyline`, `DecorativeSparkline` | `src/components/features/landmark-art.tsx` | Custom SVG | Lightweight inline-SVG city landmark scenes, hero skyline, and deterministic decorative sparklines (`aria-hidden`) |
| `PakistanCityMap`, `CityEnergyStrip`, `GeographySection`, `ZoneIcon` | `src/components/features/pakistan-map.tsx` | `three`, `motion/react`, `lucide-react`, `sonner`, `GlassSegmented` | Interactive Three.js 3D extruded Pakistan map (`pakistan-3d-map.tsx`, `geoBoundaries` real polygon, `3D View / 2D View` toggle, drag tilt, projected pill markers), 3×2 Climate & Demand Profiles card with real Wikimedia city photos & sparklines |
| `DatasetExplorer` | `src/components/features/dataset-explorer.tsx` | `vaul`, `sonner`, `motion/react`, `ZoneIcon` | Searchable REWD-P city & data-quality table (animated rows, zone icon badges) with glass Vaul detail drawer |
| `AguiWorkbench` | `src/components/features/agui-workbench.tsx` | `@ag-ui/client`, `sonner`, `motion/react` | Real `HttpAgent` stream UI, HITL approval, glass message bubbles, animated event log |
| `ProtocolSettings` | `src/components/features/protocol-settings.tsx` | `sonner` | Endpoint URL config, live HTTP `OPTIONS` probe, SDK readiness readout |
