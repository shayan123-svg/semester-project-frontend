# Architecture & Engineering Decisions (ADR Log)

This file records key technical, product, UX, and dependency decisions in Architecture Decision Record (ADR) format. Do not overwrite historical decisions; supersede them with new entries if needed.

---

## ADR-001: Adopt Phased Implementation Workflow and Phase 0 Audit Gate

- **Date:** 2026-11-13
- **Status:** Accepted
- **Decision:** Follow the 10-phase workflow (Phase 0 through Phase 9) defined in `docs/implementation_plan.md`, starting with a read-only repository audit (Phase 0) before installing dependencies or writing application code.
- **Context:** `docs/implementation_plan.md` establishes strict completion gates, documentation ownership, library selection discipline, and AG-UI backend verification requirements.
- **Alternatives Considered:** Immediately scaffolding a React/Next.js app and installing UI libraries before auditing the workspace and backend.
- **Reason for Selection:** Prevents blind dependency bloat, ungrounded architectural assumptions, and premature AG-UI/backend mismatches.
- **Trade-offs:** Adds upfront documentation and clarification work before the first UI code is written.

---

## ADR-002: Ground Documentation in Verified Repository Facts (`Not yet determined` Policy)

- **Date:** 2026-11-13
- **Status:** Accepted
- **Decision:** Replace unverified assertions in the pre-existing draft `docs/` files with verified Phase 0 audit facts, explicitly marking unknown stack, backend, and product details as `Not yet determined`.
- **Context:** Pre-existing draft files in `docs/` were created prior to `implementation_plan.md` and contained generic starter assumptions despite `frontend/` having no source code or `package.json`.
- **Alternatives Considered:** Leaving the generic draft docs untouched and appending notes.
- **Reason for Selection:** `implementation_plan.md` requires `docs/` to serve as a reliable single source of truth and prohibits invented information.
- **Trade-offs:** Requires updating `docs/` progressively as stack, design system, and backend details are confirmed.

---

## ADR-003: Next.js Target Framework & AG-UI Shared-State Integration Direction

- **Date:** 2026-11-13
- **Status:** Accepted
- **Decision:** Build the frontend using **Next.js** and integrate **AG-UI** for shared-state synchronization between the backend agent (`../backend/`) and the frontend, tailored to the **REWD-P** residential electricity & weather data mining domain (`../Ml-part/`).
- **Context:** User confirmed Next.js, sibling `../backend/` and `../Ml-part/` folders, and AG-UI shared state.
- **Alternatives Considered:** Vite + React SPA or custom non-AG-UI WebSocket protocol.
- **Reason for Selection:** Explicit user requirement for Next.js and AG-UI shared state.
- **Trade-offs:** Live backend execution waits until `../backend/` is implemented.

---

## ADR-004: Adopt "Editorial Grid Telemetry" Design System (Phase 2)

- **Date:** 2026-11-13
- **Status:** Accepted
- **Decision:** Define the visual identity in `docs/DESIGN_SYSTEM.md` around daylight-first warm technical surfaces (`#F7F6F2` / `#FFFFFF`), `1px` structural borders, Hydro-Grid Teal (`#0F6B66`) primary accent, Solar Amber (`#C26D1B`) thermal contrast, `Plus Jakarta Sans` + `JetBrains Mono` (`tabular-nums`) typography, and full light/dark CSS semantic tokens.
- **Context:** Phase 2 requires a distinctive, product-authentic design direction tailored to REWD-P analytics and AG-UI state inspection.
- **Alternatives Considered:** Default shadcn neutral zinc/slate styling or dark neon gradient templates.
- **Reason for Selection:** Supports high-readability numeric telemetry, 6-city chart differentiation, and clean inspection of AG-UI shared state.
- **Trade-offs:** Requires custom theme variables in `src/app/globals.css`.

---

## ADR-005: Use `bun` Package Manager & Next.js App Router Boilerplate

- **Date:** 2026-11-13
- **Status:** Accepted
- **Decision:** Scaffold `frontend/` with `bunx create-next-app@latest` (Next.js `16.4.6`, React `19.3.0`, TypeScript, App Router, Tailwind CSS v4, ESLint, `src/`).
- **Context:** User explicitly requested `bun` and frontend boilerplate setup while the backend is built later.
- **Alternatives Considered:** `npm` or `pnpm`.
- **Reason for Selection:** Explicit user preference (`bun@1.4.4`).
- **Trade-offs:** `bun` lives in `~/.local/share/mise/` outside the default sandbox `PATH`.

---

## ADR-006: Curated Component & AG-UI Library Stack (Phases 3–5)

- **Date:** 2026-11-13
- **Status:** Accepted
- **Decision:** Install and wire `@base-ui/react`, `lucide-react`, `sonner`, `vaul`, `cmdk`, `@number-flow/react`, `recharts`, `zustand`, `next-themes`, `clsx`, `tailwind-merge`, `class-variance-authority`, `@ag-ui/core`, `@ag-ui/client`, and `fast-json-patch`. Consulted `pick-ui-library` skill installed in `.agents/skills/pick-ui-library/`.
- **Context:** Needed accessible primitives (without mixing Base UI and Radix), charts, drawers, command palette, toasts, theme switching, and real AG-UI `HttpAgent` + RFC 6902 patch support without installing `motion` or heavy unused packages.
- **Alternatives Considered:** Installing Radix UI primitives or adding Framer Motion (`motion`) for simple CSS transitions.
- **Reason for Selection:** Follows `pick-ui-library` guidance (use Base UI for unstyled primitives, CSS transitions for hover/fades, Recharts for general charts, Zustand for shared state, Sonner for toasts, cmdk for command menus, NumberFlow for KPI transitions) and keeps a single primitive family (`@base-ui/react`).
- **Trade-offs:** `@ag-ui/client` / `HttpAgent` remains idle/unconfigured until `../backend/` exposes an AG-UI endpoint; no fake backend runs are simulated.
