# Agent Guide

This is the primary instruction manual for every AI coding agent working on this frontend project. Do not assume previous conversation context is available; `docs/` is the persistent source of project knowledge.

## 1. Product Purpose

- **Project:** Frontend application for a Data Mining semester project (per initial repository docs; exact backend endpoints, datasets, and workflows are `Not yet determined`).
- **Objective:** Build a polished, distinctive, production-quality frontend with a consistent design system, real functional interactions, and reliable agent/backend integration where applicable.

## 2. Design Philosophy

Follow the mandatory principles in [implementation_plan.md](file:///home/shayan/Desktop/University%20Work/Assignments/Data_mining/semester_project/frontend/docs/implementation_plan.md) and the current visual direction in [DESIGN_SYSTEM.md](file:///home/shayan/Desktop/University%20Work/Assignments/Data_mining/semester_project/frontend/docs/DESIGN_SYSTEM.md):

- **Current direction — "Liquid Glass" (user-mandated, ADR-007):** Light-first iOS-style glassmorphism — translucent frosted panels, specular top-edge highlights, pill controls, soft aurora color-mesh canvas, spring motion. Use the glass recipes (`.glass-panel`, `.glass-bar`, `.glass-pop`, `.glass-inset`) from `src/app/globals.css` instead of inventing new surface styles.
- **Restrained glass, never AI slop:** Glass is applied with discipline — max 2 font families (Geist Sans/Mono), at most one standout element per view, low-saturation aurora background so text contrast stays AA, purposeful spring motion only (no gratuitous looping animations).
- **Real functionality over visual imitation:** Every interactive element must work. Never create fake buttons, dead links, non-functional tabs, fake loaders, toast-only actions, or mock AI activity presented as real backend activity.

## 3. Mandatory Pre-Session Reading Order

Before beginning any implementation session, read these files in order:

1. `docs/AGENT_GUIDE.md`
2. `docs/PROJECT_CONTEXT.md`
3. `docs/ARCHITECTURE.md`
4. `docs/DESIGN_SYSTEM.md`
5. `docs/COMPONENT_REGISTRY.md`
6. `docs/DECISIONS.md`
7. `docs/PROGRESS.md`
8. Relevant sections of `docs/implementation_plan.md`

Then identify the exact next task from `docs/PROGRESS.md` without restarting completed work.

## 4. Inspect Existing Code Before Editing

Before modifying or adding code:

- Inspect `package.json`, lockfiles, and existing directory structure.
- Check `git status` and preserve any uncommitted user changes.
- Inspect affected pages, hooks, services, and components.
- Check `docs/COMPONENT_REGISTRY.md` to confirm whether an existing component already solves the problem.
- Check `docs/DESIGN_SYSTEM.md` for tokens, typography, spacing, and state behavior.
- Determine how the change will be verified (build, lint, tests, responsive/a11y checks).

## 5. Selecting Component Libraries

- Inspect `package.json` before proposing or installing any dependency.
- Do not install a whole library if copying a single component suffices, and do not install multiple libraries for the same responsibility without a documented reason.
- Candidate libraries (not mandatory) include shadcn/ui, Radix UI or Base UI (never both for identical roles without justification), Sonner (toasts), Vaul (drawers/sheets), cmdk (command menus), Number Flow (meaningful numerical transitions), and specialist UI collections.
- When Phase 4 (`pick-ui-library` skill) is set up, consult it when choosing specialist UI libraries.
- Record every selected component or library in `docs/COMPONENT_REGISTRY.md` and `docs/DECISIONS.md`.

## 6. Implementation Phases and Completion Gates

Work strictly in phase order and do not skip completion gates:

| Phase | Work | Completion Condition |
|---|---|---|
| 0 | Repository audit | Existing product understood; audit docs created |
| 1 | Agent documentation | All required `docs/` files created and accurate |
| 2 | Design system | Visual direction, tokens, and states documented in `DESIGN_SYSTEM.md` |
| 3 | Library strategy | Dependencies and component roles decided |
| 4 | Skill setup | Library-selection workflow ready (or limitation documented) |
| 5 | AG-UI research and integration | Backend audited; required agent communication works |
| 6 | Frontend implementation | Target pages and components implemented |
| 7 | Interaction polish | Relevant interactions and motion verified |
| 8 | Responsive / accessibility | Supported screen sizes and a11y checks verified |
| 9 | Final validation | Build and relevant tests pass |

If a phase is blocked by missing backend functionality or product decisions, document the blocker in `docs/PROGRESS.md` and continue only with independent work that does not invent backend behavior.

## 7. Maintaining Project Documentation

Update documentation after every meaningful unit of work and at the end of every session:

- `docs/PROGRESS.md`: Update status, completed tasks, changed files, dependencies added, verification results, known issues, exact next task, and `## Latest Session`. Never mark unverified work as completed.
- `docs/PROJECT_CONTEXT.md`: Update whenever stack, structure, integrations, or product facts change.
- `docs/ARCHITECTURE.md`: Update whenever routing, state, API, or AG-UI architecture changes.
- `docs/COMPONENT_REGISTRY.md`: Update whenever components are added, modified, or removed.
- `docs/DESIGN_SYSTEM.md`: Update whenever visual tokens, typography, or component styling conventions change.
- `docs/DECISIONS.md`: Add an ADR entry for every meaningful technical, UX, or dependency decision.
- `docs/TESTING.md`: Update test commands, coverage, and verification results.

Never fill documentation with invented information. Use `Not yet determined` where information is unavailable.

## 8. Verifying Changes

A change is not complete when code is written or looks right in one screenshot. Verify:

- **Functional:** Buttons, links, navigation, forms, drawers, dialogs, toasts, API requests, loading/error/empty states, and AG-UI events (where integrated).
- **Visual:** Layout consistency, typography, spacing, colors, alignment, component states, and restrained motion.
- **Technical:** Build, lint, console errors, imports, unused dependencies, and no accidental backend changes using commands documented in `package.json` and `docs/TESTING.md`.

## 9. Strict Restrictions (Never Do Without Authorization)

1. Never rewrite the entire application unnecessarily or replace a working architecture without justification.
2. Never install dependencies blindly or change package managers / upgrade major framework versions without explicit approval.
3. Never invent backend functionality, hardcode API credentials, or expose secrets/environment variables.
4. Never present mock AI/agent activity as real backend activity, and never expose private chain-of-thought.
5. Never implement AG-UI without first auditing the actual backend.
6. Never silently remove existing functionality or discard uncommitted user changes.
7. Never run destructive Git commands (`reset`, force `push`, etc.), or commit/push unless explicitly requested.
8. Never ignore build errors or claim unverified success.
9. Never skip documentation updates or make unrelated design changes.
