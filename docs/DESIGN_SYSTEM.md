# Design System

**Status:** Phase 7 — Liquid Glass Retheme (supersedes "Editorial Grid Telemetry", ADR-007)  
**Product:** REWD-P 6-City Residential Electricity & Weather Analytics + AG-UI Shared-State Workbench

---

## 1. Design Philosophy

- **Visual Personality — "Liquid Glass":** Light-first iOS-style glassmorphism. Translucent frosted panels floating over a soft, slowly drifting aurora color-mesh; specular top-edge highlights; pill-shaped controls; tinted-glass primary actions. Precise and airy — never a generic purple SaaS template, and never overloaded effects (no "AI slop").
- **Clarity Over Decoration:** Every surface, pill, and transition must earn its space by communicating data state, active filters, or AG-UI synchronization status.
- **One Standout Rule:** Each primary view may feature **at most one** focal interactive element (e.g., the spring-sliding `GlassSegmented` city control on Overview, or the interactive `PakistanCityMap`). Supporting panels stay quiet.
- **Real Function Only:** Every interactive element works. No mock AI activity, no fake buttons, no invented data.

---

## 2. Visual Direction

- **Canvas:** Soft light gradient (`#eef2f8`) with a fixed low-opacity aurora mesh (sky-blue, mint, lavender, peach radial washes) plus three slowly drifting blurred blobs (`52–64s` loops; disabled under `prefers-reduced-motion`). Dark mode: obsidian `#0a0e14` canvas with deepened washes.
- **Glass Recipes (defined once in `src/app/globals.css`, reuse everywhere):**
  | Class | Purpose |
  |---|---|
  | `.glass-panel` | Cards/panels: `blur(20px) saturate(180%)`, `rgba(255,255,255,0.58)`, 1px white border, soft shadow + inset specular highlight |
  | `.glass-bar` | Sidebar / topbar / secondary pills: stronger `blur(24px)`, weaker fill |
  | `.glass-pop` | Popovers, dropdowns, command palette: `blur(28px)` + `rgba(255,255,255,0.82)` |
  | `.glass-inset` | Recessed areas inside panels (tracks, code blocks, mini tiles) |
  | `.btn-primary-glass` / `.btn-destructive-glass` | iOS-style tinted gradient buttons with colored glow + top sheen |
- **Navigation Style:** Persistent collapsible glass left rail (`240px` / `64px`) on desktop, glass Vaul drawer on mobile, floating glass top utility bar (`52px`) with route context, city scope, and real AG-UI connection status.
- **Component Shapes:** Pills everywhere — buttons, badges, segmented controls, tabs, inputs (`rounded-full`); cards and drawers `20–24px` radius. Radius tokens: `--radius-sm: 8px`, `--radius-md: 12px`, `--radius-lg: 20px`.
- **Content Density:** Balanced analytical density — panels remain inspectable side-by-side.

---

## 3. Color Tokens (Semantic CSS Variables)

All components reference semantic tokens; new surfaces must use the glass classes, not raw rgba.

### Light Mode (`:root`) — key tokens

| Token | Value | Role |
|---|---|---|
| `--background` | `#eef2f8` | Aurora canvas base |
| `--foreground` | `#10151d` | Primary ink |
| `--card` | `rgba(255,255,255,0.62)` | Panel fill (via `.glass-panel`) |
| `--popover` | `rgba(255,255,255,0.82)` | Floating overlays |
| `--primary` | `#0a84ff` | iOS-blue tinted glass actions / active indicators |
| `--primary-from` / `--primary-to` | `#3da0ff` / `#0a84ff` | Primary button gradient |
| `--secondary` | `rgba(255,255,255,0.55)` | Glass secondary surfaces |
| `--muted` | `rgba(15,23,42,0.05)` | Inset recessed areas |
| `--muted-foreground` | `#5b6575` | Captions, metadata |
| `--accent` | `rgba(10,132,255,0.1)` | Hover/selection tint |
| `--destructive` | `#e5484d` | Destructive actions, failed runs |
| `--border` | `rgba(255,255,255,0.65)` | Glass edge highlights |
| `--input` | `rgba(15,23,42,0.14)` | Form field borders |
| `--ring` | `#0a84ff` | Focus ring (`2px`, always visible) |
| `--glass` / `--glass-strong` / `--glass-weak` | white @ 58% / 78% / 42% | Glass fills |
| `--glass-border` | white @ 70% | Glass borders |
| `--glass-shadow` / `--glass-highlight` | soft drop / inset top sheen | Glass elevation |

Dark mode (`.dark`) mirrors every token with translucent dark glass (`rgba(24,30,38,0.55)`, borders `rgba(255,255,255,0.09)`, gradient primary `#0a84ff→#0060df`).

### Status Tokens

| Token | Light | Dark | Meaning |
|---|---|---|---|
| `--status-success` | `#15803d` | `#22c55e` | Verified data, connected run complete |
| `--status-warning` | `#b45309` | `#f59e0b` | Pending backend, anomaly flags |
| `--status-danger` | `#e5484d` | `#ff6369` | Disconnected error, run failed |
| `--status-info` | `#1d6fb8` | `#60a5fa` | Active AG-UI stream |

### 6-City Domain Palette (charts, map nodes, zone icons)

| Token | Light | City / Role |
|---|---|---|
| `--chart-1` | `#0d9488` | Islamabad — foothills, primary usage series |
| `--chart-2` | `#d97706` | Multan — hyper-arid peak heat |
| `--chart-3` | `#2563eb` | Karachi — coastal maritime |
| `--chart-4` | `#e1543f` | Lahore — high-load urban demand |
| `--chart-5` | `#8b5cf6` | Peshawar — semi-arid basin |
| `--chart-6` | `#16a34a` | Skardu — alpine |

City hexes live in `src/data/rewdp-reference.ts` (`chartColorHex`) and must stay in sync with these tokens.

---

## 4. Typography

- **Sans Family (`--font-sans`):** `Geist` (`geist/font/sans`, self-hosted via the `geist` package), fallback `system-ui, sans-serif`.
- **Mono Family (`--font-mono`):** `Geist Mono` (`geist/font/mono`) — numeric telemetry (`kW`, `kWh`, `°C`), timestamps, dataset IDs, AG-UI JSON.
- **No additional display fonts** (maximum 2 font families).

### Type Scale & Weights

| Role | Size / Line-Height | Weight | Notes |
|---|---|---|---|
| Page Heading (`h1`) | `26px` / `1.2` | `600` | `-0.02em` tracking, one per page |
| Section Heading (`h2`) | `17px` / `1.35` | `600` | Panel/section headers |
| Card Title (`h3`) | `15px` / `1.4` | `600` | Concise titles |
| Body Text | `13–14px` / `1.55` | `400` | Default prose |
| Label / Control | `12px` / `1.3` | `500` | Form labels, column headers |
| Caption / Micro | `11px` / `1.3` | `500` | Uppercase metadata tags (`.font-mono` for IDs) |
| KPI Numerals | `30px` / `1.15` | `600` | `tabular-nums`, NumberFlow transitions |

---

## 5. Spacing, Shadows & Layout

- **Spacing Scale:** 4px base (`4, 8, 12, 16, 20, 24, 32, 48, 64px`).
- **Panel Padding:** `p-5` standard; `p-3.5` compact mini-cards.
- **Grid Gap:** `gap-3` mini-cards, `gap-4` sibling cards, `gap-6` major sections.
- **Max Content Width:** `1440px` centered (`px-4 sm:px-6 lg:px-8`).
- **Shadows:** Glass shadows only (`--glass-shadow` + `--glass-highlight`); popovers get a deeper ambient shadow via `.glass-pop`.
- **Breakpoints:** Mobile `<640px`, Tablet `640–1023px`, Laptop `1024–1279px`, Desktop `≥1280px`.

---

## 6. Iconography

- **Library:** `lucide-react` (16px in controls, 20px in headers/empty states).
- **Zone icons (per-city graphical identity):** `CloudSun` Islamabad, `Waves` Karachi, `Sun` Lahore, `ThermometerSun` Multan, `Wind` Peshawar, `MountainSnow` Skardu — via the shared `ZoneIcon` lookup in `src/components/features/pakistan-map.tsx`. Icons tint city color inside `chartColorHex @ 12%` circular chips.
- Icons clarify navigation, status, or actions — never decorative clutter.

---

## 7. Motion (`motion/react` — ADR-008)

- **Purposeful motion only:** entrance reveals, shared-layout transitions, status updates, meaningful metric changes.
- **Standard entrance (`RiseIn` pattern):** `{ opacity: 0, y: 18, scale: 0.98 } → animate` with spring `stiffness 260, damping 26`, `0.05s` stagger per index.
- **Segmented thumb (`GlassSegmented`):** `layoutId` shared layout, spring `stiffness 420, damping 34, mass 0.9`.
- **List items:** fade/slide `0.2–0.25s easeOut`, capped stagger delay (`≤0.3s`).
- **Micro-feedback:** `150–200ms`; hover lift on cards `-2px` CSS transition.
- **No layout shift:** never animate `width`/`height` in ways that reflow neighbors (demand bars animate inside fixed tracks).
- **Reduced motion:** global `prefers-reduced-motion` kill-switch in `globals.css` + aurora blob opt-out.

---

## 8. Component State Behavior

| State | Standard |
|---|---|
| **Default** | Glass surface with clear AA contrast |
| **Hover** | Fill brightens toward `--glass-strong` / `bg-white/55`; cards lift `-2px` |
| **Focus** | `2px` solid `--ring` with offset — never suppressed |
| **Active / Selected** | `GlassSegmented` white thumb; tinted ring `cityColor @ 40%` on city cards; primary fill on nav-active icons |
| **Disabled** | `opacity: 0.5`, `cursor: not-allowed` |
| **Loading** | Structural skeleton or honest spinner (`LoadingState`) |
| **Error** | Translucent tinted banner (`ErrorBanner`, animates in) with recovery action |
| **Success** | Sonner glass toast only for real completed actions |
| **Empty** | Structured glass `EmptyState` (filter-empty vs. backend-not-connected) with reset action |
