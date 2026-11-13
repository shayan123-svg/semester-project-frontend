# Testing & Verification

**Status:** Static Lint & Production Build Verified (`2026-11-13`)

## 1. Available Commands (from `package.json`)

| Check | Command | Last Run Result |
|---|---|---|
| Dev server | `bun run dev` | Configured (`next dev`) |
| Production build & TypeScript | `bun run build` | **Passed** (`next build` — Next.js `16.4.6` Turbopack, compiled in `5.9s`, TypeScript in `11.6s`, `7/7` static pages generated) |
| Start production server | `bun run start` | Configured (`next start`) |
| Lint | `bun run lint` | **Passed** (`eslint` — 0 errors, 0 warnings) |

## 2. Verified Checks (Current Boilerplate)

- **ESLint (`bun run lint`):** Caught and resolved two React 19 `react-hooks/set-state-in-effect` issues (`src/components/shell/app-shell.tsx` replaced `useEffect` mount state with `useSyncExternalStore`; `src/components/features/protocol-settings.tsx` removed redundant `useEffect` sync). Re-ran and passed with exit code `0`.
- **Production Build (`bun run build`):** Compiled TypeScript (`strict: true`), Tailwind CSS v4 (`@tailwindcss/turbopack`), and all App Router routes (`/`, `/_not-found`, `/agent`, `/explorer`, `/settings`) with `cacheComponents: true` and `partialPrefetching: true`.

## 3. Pending Verification (Next Sessions)

- **Browser & Responsive QA (Phase 8):** Start `bun run dev` and inspect `/`, `/explorer`, `/agent`, and `/settings` across desktop, tablet, and mobile viewports (including `vaul` drawer, `⌘K` command menu, Recharts responsiveness, keyboard focus, and light/dark theme switching).
- **Live AG-UI End-to-End Integration (Phase 5 / 9):** Blocked until `../backend/` exposes an AG-UI HTTP/SSE endpoint to test live `RUN_STARTED`, `STATE_SNAPSHOT`, `STATE_DELTA`, `TOOL_CALL_*`, and `interrupt` resume flows.
- **Unit / Component Tests:** Not yet configured (`vitest` / `@testing-library/react` or `playwright` can be added when unit/E2E testing is prioritized).
