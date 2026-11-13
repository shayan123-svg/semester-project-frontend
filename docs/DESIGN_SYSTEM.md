# Design System

**Status:** Phase 2 Completed (Visual Direction, Tokens, Typography, Component Behavior, Motion)  
**Product:** REWD-P Residential Electricity & Weather Analytics + AG-UI Shared-State Workbench

---

## 1. Design Philosophy

- **Visual Personality — "Editorial Grid Telemetry":** Precision energy-grid instrumentation paired with clean meteorological almanac typography. High clarity, structured hairline rules, crisp numeric alignment, and calm density—never a generic purple/blue SaaS template or decorative glassmorphism.
- **Clarity Over Decoration:** Every surface, rule, badge, and transition must earn its space by communicating data state, active filters, or AG-UI synchronization status.
- **One Standout Rule:** Each primary view may feature **at most one** focal interactive element (e.g., the 6-city climate/demand comparison strip on Overview, the synchronized household anomaly/profile explorer on Datasets, or the live AG-UI state-sync timeline in the Agent Workbench). Supporting panels stay quiet.
- **Consistent Density & Hierarchy:** Prefer `1px` structural borders over stacked drop shadows; use tabular numerals (`tabular-nums`) for all `kW`, `kWh`, `°C`, `%`, row counts, and timestamps.

---

## 2. Visual Direction

- **Surface Treatment:** Daylight-first warm technical paper (`#F7F6F2`) with crisp `#FFFFFF` instrument panels and `1px` warm-stone borders (`#E2E0D8`). Optional control-room dark theme (`#0E1113` canvas, `#151A1E` surfaces) with calibrated contrast.
- **Navigation Style:** Persistent collapsible left navigation rail (`240px` expanded / `64px` compact) on desktop, responsive drawer on mobile/tablet, paired with a slim `52px` top utility bar showing active route context, city/dataset scope, and real AG-UI connection status.
- **Component Shapes:** Crisp, restrained geometry:
  - Small controls, badges, chips: `4px` (`--radius-sm`)
  - Inputs, buttons, standard controls: `6px` (`--radius-md`)
  - Instrument panels, cards, dialogs: `8px` (`--radius-lg`)
  - Avoid overly round `16px–24px` bubble cards everywhere.
- **Content Density:** Balanced analytical density—compact enough to inspect tables, KPIs, and shared agent state side-by-side without crowding.

---

## 3. Color Tokens (Semantic CSS Variables)

All components must reference semantic tokens (never hardcode hex values in component JSX).

### Light Mode (`:root`)

| Token | Hex | Role |
|---|---|---|
| `--background` | `#F7F6F2` | Main app canvas (warm technical paper) |
| `--foreground` | `#14171A` | Primary body & heading ink |
| `--card` | `#FFFFFF` | Primary instrument panel / card surface |
| `--card-foreground` | `#14171A` | Text on card surfaces |
| `--popover` | `#FFFFFF` | Dropdowns, tooltips, command menus |
| `--popover-foreground` | `#14171A` | Text inside popovers |
| `--primary` | `#0F6B66` | Primary actions, active indicators (Hydro-Grid Teal) |
| `--primary-foreground` | `#FFFFFF` | Text on primary fill |
| `--secondary` | `#ECEAE2` | Secondary buttons, subtle pills, active nav tint |
| `--secondary-foreground` | `#1E2429` | Text on secondary surfaces |
| `--muted` | `#F1EFE8` | Table zebra / subtle recessed areas |
| `--muted-foreground` | `#5A636B` | Captions, axis labels, metadata |
| `--accent` | `#E6F1EF` | Hover highlight & active selection tint |
| `--accent-foreground` | `#0B4F4B` | Text on accent surface |
| `--destructive` | `#B91C1C` | Destructive actions, failed runs, critical errors |
| `--destructive-foreground` | `#FFFFFF` | Text on destructive fill |
| `--border` | `#E2E0D8` | Hairline `1px` panel and table dividers |
| `--input` | `#D5D2C8` | Form field borders |
| `--ring` | `#0F6B66` | Accessible focus ring (`2px` offset) |

### Dark Mode (`.dark`)

| Token | Hex | Role |
|---|---|---|
| `--background` | `#0E1113` | Obsidian control-room canvas |
| `--foreground` | `#ECEFF2` | Primary ink |
| `--card` | `#151A1E` | Elevated instrument surface |
| `--card-foreground` | `#ECEFF2` | Text on cards |
| `--popover` | `#1A2025` | Floating overlays |
| `--popover-foreground` | `#ECEFF2` | Overlay text |
| `--primary` | `#24A89E` | Tuned teal for AA contrast on dark |
| `--primary-foreground` | `#071716` | Text on primary |
| `--secondary` | `#1E252B` | Secondary controls |
| `--secondary-foreground` | `#DCE2E7` | Text on secondary |
| `--muted` | `#1A2026` | Recessed regions |
| `--muted-foreground` | `#96A1AB` | Supporting metadata |
| `--accent` | `#163331` | Active row / selection tint |
| `--accent-foreground` | `#99E6DF` | Text on accent |
| `--destructive` | `#DC2626` | Destructive/error accent |
| `--destructive-foreground` | `#FFFFFF` | Text on destructive |
| `--border` | `#262E35` | Subtle structural dividers |
| `--input` | `#313B44` | Input borders |
| `--ring` | `#24A89E` | Visible focus ring |

### Status & Telemetry Tokens

| Token | Light | Dark | Meaning |
|---|---|---|---|
| `--status-success` | `#15803D` | `#22C55E` | Verified data, connected AG-UI run complete |
| `--status-warning` | `#B45309` | `#F59E0B` | Pending backend, partial coverage, data anomaly flag |
| `--status-danger` | `#B91C1C` | `#EF4444` | Disconnected error, invalid input, run failed |
| `--status-info` | `#1D5B8C` | `#60A5FA` | Active AG-UI stream, neutral analytical note |

### Chart & 6-City Domain Palette

| Token | Hex | Suggested City / Metric Mapping |
|---|---|---|
| `--chart-1` | `#0F6B66` | Islamabad / Primary `usage_kw` series |
| `--chart-2` | `#C26D1B` | Multan / Peak cooling & temperature |
| `--chart-3` | `#2B5B84` | Karachi / Coastal humidity & wind |
| `--chart-4` | `#B84A39` | Lahore / High-load urban demand |
| `--chart-5` | `#6D597A` | Peshawar / Semi-arid mixed profile |
| `--chart-6` | `#4C7A57` | Skardu / Alpine heating & baseline |

---

## 4. Typography

- **Sans Family (`--font-sans`):** `Plus Jakarta Sans` (loaded via `next/font/google`), fallback `system-ui, -apple-system, sans-serif`.
- **Mono Family (`--font-mono`):** `JetBrains Mono` (loaded via `next/font/google`), fallback `ui-monospace, monospace` — used for numeric telemetry (`kW`, `kWh`, `°C`), ISO timestamps, dataset IDs, and AG-UI JSON state diffs.
- **No additional display fonts** (maximum 2 font families).

### Type Scale & Weights

| Role | Size / Line-Height | Weight | Tracking | Notes |
|---|---|---|---|---|
| Display / Hero KPI | `1.875rem` (`30px`) / `1.15` | `600` | `-0.025em` | `tabular-nums`, reserved for key metrics |
| Page Heading (`h1`) | `1.5rem` (`24px`) / `1.25` | `600` | `-0.02em` | One `h1` per page |
| Section Heading (`h2`) | `1.0625rem` (`17px`) / `1.35` | `600` | `-0.01em` | Panel and section headers |
| Card Title (`h3`) | `0.9375rem` (`15px`) / `1.4` | `600` | `0` | Concise 2–5 word titles |
| Body Text | `0.875rem` (`14px`) / `1.55` | `400` | `0` | Default readable prose |
| Supporting / Muted | `0.8125rem` (`13px`) / `1.45` | `400` | `0` | Descriptions, table sub-rows |
| Label / Control | `0.75rem` (`12px`) / `1.3` | `500` | `0.01em` | Form labels, column headers |
| Caption / Micro | `0.6875rem` (`11px`) / `1.3` | `500` | `0.04em` | Uppercase metadata tags, units |
| Code & Numerals | `0.8125rem` (`13px`) / `1.45` | `400–500` | `0` | `font-mono tabular-nums` |

---

## 5. Spacing, Borders, Shadows & Layout Constraints

- **Spacing Scale:** `4px` base unit (`4, 8, 12, 16, 20, 24, 32, 48, 64px`).
- **Panel Padding:** `16px` (`p-4`) on compact telemetry cards, `20px–24px` (`p-5` / `p-6`) on primary workspace panels.
- **Grid Gap:** `16px` (`gap-4`) standard between sibling cards; `24px` (`gap-6`) between major page sections.
- **Max Content Width:** `1440px` centered inside the main shell (`px-4 sm:px-6 lg:px-8`).
- **Borders:** `1px solid var(--border)` defines hierarchy.
- **Shadows:** Flat by default (`shadow-none`) for grounded panels; `0 1px 2px rgba(15, 23, 42, 0.04)` for elevated cards if needed; `0 8px 24px rgba(15, 23, 42, 0.08)` strictly for popovers, modals, and drawers.
- **Responsive Breakpoints:** Mobile `< 640px` (`sm`), Tablet `640px–1023px` (`md`/`lg`), Laptop `1024px–1279px` (`lg`), Desktop `>= 1280px` (`xl`).

---

## 6. Iconography

- **Library:** `lucide-react` (consistent `1.75px` stroke weight, `16px` inside buttons/nav, `20px` in headers/empty states).
- **Rule:** Use icons strictly to clarify navigation, status, or actions—never as decorative clutter next to every label.

---

## 7. Component State Behavior

Every interactive component must implement predictable states:

| State | Visual & Interaction Standard |
|---|---|
| **Default** | Clean `1px` border or muted surface, clear contrast (`>= 4.5:1` text). |
| **Hover** | Subtle background shift (`--accent` / `--muted`) or `5–8%` fill darkening; `150ms` ease. |
| **Focus** | `2px` solid `--ring` outline with `2px` offset (`focus-visible:outline-none focus-visible:ring-2`). Never suppress focus rings. |
| **Active / Selected** | Distinct left/bottom `2px` `--primary` bar or `--accent` surface with `--accent-foreground` text. |
| **Disabled** | `opacity: 0.5`, `cursor: not-allowed`, removed from interactive activation. |
| **Loading** | Structural skeleton matching final layout dimensions (no layout shift) or honest inline spinner with descriptive status text. |
| **Error** | Clear inline border (`--destructive`), concise recovery message, and retry action where applicable. |
| **Success** | Brief `--status-success` indicator or Sonner toast only for real completed actions. |
| **Empty** | Structured `EmptyState` explaining why data is absent (e.g., filter yielded 0 matches vs. backend not connected yet) plus reset/action control. |

---

## 8. Motion Principles

- **Purposeful Motion Only:** Animate route/tab transitions, drawers/sheets (Vaul), expandable sections, status updates, and meaningful metric changes (Number Flow only when state changes, not on static page loads).
- **Timing:** `150ms` for micro-feedback (hover, toggles), `200ms–240ms` for panels/drawers using `cubic-bezier(0.2, 0.8, 0.2, 1)`. Zero exaggerated spring bounce.
- **No Layout Shift:** Never animate `width`/`height` in ways that reflow neighboring columns unpredictably.
- **Reduced Motion:** Wrap transitions and respect `@media (prefers-reduced-motion: reduce)` by disabling transforms/delays and keeping instant opacity swaps.
