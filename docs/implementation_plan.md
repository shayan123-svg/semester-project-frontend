# Frontend Experience Engineering
## Product Requirements Document & Agent Implementation Plan

**Document:** `docs/implementation_plan.md`  
**Project:** Existing application (identify through repository audit)  
**Status:** Planning and implementation  
**Primary objective:** Build a polished, distinctive, production-quality frontend with a consistent design system and excellent interaction quality.

---
### Documentation Ownership

You are responsible for creating and maintaining every documentation file listed in the proposed `docs/` structure.

Do not expect the user to manually create these files.

During Phase 0, create:
- AGENT_GUIDE.md
- PROJECT_CONTEXT.md
- ARCHITECTURE.md
- COMPONENT_REGISTRY.md
- DECISIONS.md
- PROGRESS.md
- TESTING.md

During Phase 2, create and complete:
- DESIGN_SYSTEM.md

The user only provides the master `implementation_plan.md`. All other documentation must be generated from actual repository inspection, implementation decisions, and verified project progress.

Never fill documentation with invented information. Use `Not yet determined` where information is unavailable.


# 1. Mission

You are acting as a Senior Frontend Engineer, UI/UX Engineer, Design Systems Engineer, and implementation agent.

Your responsibility is to improve and evolve the existing frontend into a cohesive, production-grade product experience.

The goal is NOT to generate another generic AI-looking interface.

The goal is to build an application that feels:

- Intentionally designed by a skilled product design team.
- Consistent across all pages and components.
- Responsive and accessible.
- Fast, fluid, and reliable.
- Rich in useful interactions without unnecessary visual noise.
- Technically maintainable and easy to extend.
- Native to its product purpose rather than resembling a generic SaaS template.

You must think before implementing. Inspect the existing application, understand its architecture, establish a visual direction, document decisions, and execute in controlled phases.

**Do not start by randomly installing libraries or replacing existing components.**

---

# 2. Core Principles

These principles are mandatory throughout the project.

## 2.1 Product quality over AI-generated appearance

Avoid common AI-generated UI patterns:

- Generic purple/blue gradients everywhere.
- Excessive glassmorphism.
- Random glowing borders.
- Unnecessary floating cards.
- Repeated rounded containers around everything.
- Oversized headings without a clear hierarchy.
- Excessive icons and decorative elements.
- Unnecessary animations.
- Identical layouts across unrelated pages.
- Generic dashboards that look like templates.

Every design decision must serve a purpose.

## 2.2 One standout rule

Every page or major interface section may have one distinctive visual feature.

Examples:

- A particularly good navigation transition.
- A well-designed interactive visualization.
- An elegant agent activity timeline.
- A distinctive hero composition.
- A carefully animated status indicator.

Do not make every component compete for attention.

## 2.3 Consistency over component quantity

A smaller set of well-designed, reusable components is better than dozens of inconsistent components.

Maintain consistency in:

- Typography.
- Spacing.
- Colors.
- Border radii.
- Shadows.
- Motion.
- Component states.
- Interaction patterns.

## 2.4 Real functionality over visual imitation

Every interactive element must work.

Do not create:

- Fake buttons.
- Decorative dropdowns.
- Non-functional tabs.
- Dead navigation links.
- Fake loading indicators.
- Buttons that only display a toast without performing the intended action.
- Mock AI activity presented as real backend activity.

When backend functionality does not exist, document the limitation and use clearly identified development placeholders only where necessary.

---

# 3. Phase 0: Repository Audit and Project Discovery

**Do not modify application code during this phase.**

First, inspect the existing repository.

## 3.1 Inspect the project

Identify:

- Framework and version.
- React version.
- Package manager.
- Existing routing structure.
- Application entry points.
- Folder organization.
- Existing UI component architecture.
- Styling approach.
- Tailwind version and configuration.
- Existing design tokens.
- Installed component libraries.
- Animation libraries.
- Icon libraries.
- State management.
- API communication layer.
- Authentication and authorization.
- Existing backend integration.
- Existing tests.
- Build and lint scripts.

Inspect `package.json` before proposing dependencies.

Inspect existing pages and reusable components before deciding what should be changed.

## 3.2 Understand the actual product

Determine:

- What the application does.
- Who its users are.
- What its primary workflows are.
- Which pages are important.
- Which interactions already exist.
- Which features are connected to real backend services.
- Which areas are incomplete.

Do not invent product functionality or assume that this is a generic AI chatbot.

## 3.3 Audit existing UI

Evaluate:

- Layout consistency.
- Typography hierarchy.
- Color usage.
- Component consistency.
- Navigation.
- Responsive behavior.
- Loading states.
- Error states.
- Empty states.
- Accessibility.
- Interaction feedback.
- Animation quality.

Identify visual inconsistencies and functional problems.

## 3.4 Audit report

Save findings in:

`docs/PROJECT_CONTEXT.md`

Include:

1. Project summary.
2. Existing technology stack.
3. Repository structure.
4. Existing design approach.
5. Existing component libraries.
6. Existing integrations.
7. Major frontend issues.
8. Potential compatibility concerns.
9. Recommended implementation direction.

Also create the initial `docs/ARCHITECTURE.md`.

**Phase 0 completion condition:** The repository and existing product are understood. No unnecessary code changes or dependency installations have been made.

---

# 4. Phase 1: Agent Operating Documentation

Create the following documentation files inside `docs/`.

## 4.1 AGENT_GUIDE.md

This is the primary instruction manual for every AI coding agent working on the project.

It must explain:

- The product's purpose.
- The design philosophy.
- How to read project documentation.
- How to inspect existing code before editing.
- How to select component libraries.
- How to follow the implementation phases.
- How to update project context.
- How to maintain progress.
- How to document decisions.
- How to verify changes.
- What must never be done without authorization.

Every agent must read these files before beginning implementation:

1. `AGENT_GUIDE.md`
2. `PROJECT_CONTEXT.md`
3. `ARCHITECTURE.md`
4. `DESIGN_SYSTEM.md`
5. `COMPONENT_REGISTRY.md`
6. `DECISIONS.md`
7. `PROGRESS.md`
8. Relevant sections of `implementation_plan.md`

The agent must not assume that its previous conversation context is available.

The documentation is the persistent source of project knowledge.

## 4.2 PROJECT_CONTEXT.md

Maintain the actual product and technical context.

Update it whenever important project facts change.

## 4.3 ARCHITECTURE.md

Document:

- Application architecture.
- Routing.
- Component hierarchy.
- State management.
- API integration.
- Backend communication.
- Agent communication.
- Shared utilities.
- Important data flows.

Do not introduce a new architecture simply because it is fashionable.

## 4.4 DESIGN_SYSTEM.md

This is the single source of truth for visual decisions.

It must document:

- Design philosophy.
- Color palette.
- Typography.
- Font weights.
- Type scale.
- Spacing scale.
- Border radii.
- Shadows.
- Borders.
- Layout constraints.
- Responsive breakpoints.
- Iconography.
- Animation principles.
- Component styling conventions.
- Light and dark theme behavior, if supported.

Use design tokens instead of scattering arbitrary values throughout components.

## 4.5 COMPONENT_REGISTRY.md

Maintain a registry of:

- Existing reusable components.
- New components.
- Component ownership.
- Source library.
- Installation or implementation details.
- Variants.
- Usage guidelines.
- Dependencies.

Before creating a new component, check whether an existing component already solves the problem.

## 4.6 DECISIONS.md

Maintain an Architecture Decision Record-style log.

For every important decision, record:

- Date.
- Decision.
- Context.
- Alternatives considered.
- Reason for selection.
- Trade-offs.

Example:

**Decision:** Use Sonner for toast notifications.

**Reason:** Provides polished notification behavior and avoids maintaining a custom notification system.

## 4.7 PROGRESS.md

Maintain the current implementation state.

Every completed task must be recorded.

Use:

- Not started.
- In progress.
- Blocked.
- Completed.
- Verified.

Record:

- Current phase.
- Completed tasks.
- Files changed.
- Dependencies added.
- Tests performed.
- Outstanding issues.
- Exact next task.

Never mark work as completed if it has not been verified.

## 4.8 TESTING.md

Document:

- Available test commands.
- Build validation.
- Lint validation.
- Component tests.
- Interaction tests.
- Responsive testing.
- Accessibility checks.
- Browser verification.
- Known limitations.

---

# 5. Phase 2: Design Direction and Design System

Before large-scale UI implementation, establish a coherent visual identity.

Do not copy an existing website or component library's default styling.

Use existing product context to establish a distinctive design direction.

## 5.1 Visual direction

Determine:

- Overall visual personality.
- Typography direction.
- Primary and secondary colors.
- Surface treatments.
- Content density.
- Navigation style.
- Component shapes.
- Interaction personality.
- Motion philosophy.

Avoid selecting colors and fonts randomly.

The visual system must support the product's purpose.

## 5.2 Design tokens

Define reusable tokens for:

- Background.
- Foreground.
- Primary.
- Secondary.
- Muted.
- Accent.
- Destructive.
- Border.
- Input.
- Focus ring.
- Card surfaces.
- Popovers.
- Chart colors.
- Status colors.

Use semantic tokens rather than hardcoding colors inside every component.

If the project already uses a compatible token system, extend it rather than replacing it.

## 5.3 Typography

Establish a clear hierarchy for:

- Display headings.
- Page headings.
- Section headings.
- Body text.
- Supporting text.
- Labels.
- Captions.
- Code and numerical values.

Choose fonts based on the actual product direction.

Do not use multiple font families without a reason.

## 5.4 Component behavior

Document consistent behavior for:

- Hover.
- Focus.
- Active.
- Disabled.
- Loading.
- Error.
- Success.
- Empty.
- Selected.

Every reusable component must have predictable behavior.

## 5.5 Motion principles

Animations must communicate something.

Use motion for:

- State transitions.
- Feedback.
- Navigation.
- Content appearance.
- Progress.
- Expand/collapse.
- Drag and gesture interactions.

Avoid animations that slow down normal tasks.

Respect `prefers-reduced-motion`.

---

# 6. Phase 3: Component Library Strategy

Use libraries selectively.

The libraries listed below are candidates, not mandatory dependencies.

The agent must inspect the existing project and verify compatibility before choosing anything.

## 6.1 Foundation: shadcn/ui

Website: https://ui.shadcn.com/

Purpose:

- Base component architecture.
- Accessible UI patterns.
- Buttons.
- Inputs.
- Cards.
- Dialogs.
- Dropdowns.
- Forms.
- Tabs.
- Tables.
- Tooltips.
- Popovers.

Rules:

1. Use shadcn/ui as a foundation, not as the final design.
2. Customize components according to `DESIGN_SYSTEM.md`.
3. Avoid leaving the default shadcn appearance untouched across the whole application.
4. Prefer composition and reusable variants.
5. Preserve accessibility.
6. Avoid copying the same component multiple times with slightly different styling.

Check the existing shadcn setup and its underlying primitive implementation before adding components.

## 6.2 Accessible primitives: Base UI / Radix UI

Websites:

- https://base-ui.com/
- https://www.radix-ui.com/

Use when a low-level, accessible primitive is needed.

Do not introduce both Base UI and Radix for identical responsibilities without a specific compatibility reason.

Check the current shadcn component implementation before replacing its underlying primitive.

## 6.3 Specialist interaction libraries

### Sonner

https://sonner.emilkowal.ski/

Use for:

- Toast notifications.
- Success feedback.
- Error feedback.
- Loading notifications.
- Actionable notifications.

Requirements:

- Consistent positioning.
- Appropriate duration.
- Useful messages.
- No unnecessary toast spam.
- Promise-based notifications where appropriate.
- Accessible notification behavior.

### Vaul

https://vaul.emilkowal.ski/

Use for:

- Mobile-friendly drawers.
- Bottom sheets.
- Gesture-based interactions.
- Contextual panels.

Requirements:

- Smooth gestures.
- Correct focus handling.
- Proper dismissal behavior.
- Responsive behavior.
- Keyboard accessibility.

### cmdk

https://cmdk.paco.me/

Use for:

- Command menus.
- Application-wide command palette.
- Searchable action menus.

Only implement a command palette if it adds genuine product value.

### Number Flow

https://number-flow.barvian.me/

Use for:

- Animated numerical transitions.
- Metrics.
- Counters.
- Statistics.
- Live numerical updates.

Do not animate every number on the page.

Use it when a changing value deserves visual emphasis.

## 6.4 Design component libraries

Evaluate these libraries for suitable components:

- Magic UI: https://magicui.design/
- Aceternity UI: https://ui.aceternity.com/
- 21st.dev: https://21st.dev/
- Beautiful UI: https://beautifului.dev/
- RareUI: https://rareui.in/
- React Bits: https://www.reactbits.dev/

Use them for specific design needs, not as a reason to decorate every page.

Possible use cases:

- Background effects.
- Visual hero sections.
- Distinctive interactive elements.
- Motion components.
- Special page transitions.
- Unique cards.
- Interactive visualizations.

### Selection rules

Before choosing a component:

1. Identify the exact UI problem.
2. Check the existing component registry.
3. Inspect available libraries.
4. Use `pick-ui-library` where appropriate.
5. Verify compatibility with the project's React and Next.js versions.
6. Check accessibility and responsiveness.
7. Check maintenance and documentation.
8. Inspect dependencies and bundle impact.
9. Record the selected component in `COMPONENT_REGISTRY.md`.

Do not install a whole library if copying one suitable component is sufficient.

Do not install multiple libraries that solve the same problem without a documented reason.

---

# 7. Phase 4: UI Library Selection Skill

Install the requested skill when the agent environment supports it.

Recommended command:

```bash
npx skills add https://github.com/emilkowalski/skills --skill pick-ui-library
```

Repository:

https://github.com/emilkowalski/skills

Official skill guidance:

https://www.skills.sh/emilkowalski/skills/pick-ui-library

The skill helps select a suitable library for a particular UI task.

Rules:

1. Read the skill's instructions after installation.
2. Do not assume the skill is automatically invoked for every task.
3. Explicitly invoke it when choosing a specialist UI library.
4. Check `package.json` first.
5. Do not replace an existing working library merely because the skill suggests another one.
6. Document the decision.
7. Do not blindly follow recommendations if the existing architecture makes them unsuitable.

If the skill cannot be installed, continue using these selection principles and document the limitation.

---

# 8. Phase 5: AG-UI Integration

Official resources:

- https://docs.ag-ui.com/
- https://github.com/ag-ui-protocol/ag-ui

## 8.1 Purpose

AG-UI is the Agent-User Interaction Protocol.

It provides a standardized, event-based communication layer between agent backends and frontend applications.

It is not a visual component library.

It must be integrated as an architectural capability, not treated as a styling dependency.

## 8.2 First understand the existing backend

Before implementing AG-UI:

- Identify the current backend framework.
- Identify the agent framework.
- Inspect existing endpoints.
- Understand the request and response formats.
- Understand streaming behavior.
- Inspect existing state management.
- Identify authentication requirements.
- Determine whether the backend already supports AG-UI.

Do not rewrite the backend just to add AG-UI.

If the existing backend is built with LangGraph, investigate the official AG-UI and LangGraph integration path before implementing custom event handling.

## 8.3 Core event categories

Understand and document the relevant AG-UI events:

- Run lifecycle events.
- Text message events.
- Tool call events.
- State management events.
- Activity events.
- Subagent events.
- Custom events where necessary.

Implement only the events required by actual product workflows.

## 8.4 Frontend capabilities

The frontend should be capable of representing:

- Agent execution status.
- Streaming text.
- Tool execution.
- Tool arguments and results where appropriate.
- Agent activity.
- Errors.
- Human approval requirements.
- State changes.
- Completed runs.

Do not expose internal reasoning or private chain-of-thought.

Show useful execution status and user-facing explanations instead.

## 8.5 State synchronization

Understand:

- State snapshots.
- State deltas.
- Message snapshots.
- Reconnection behavior.
- Event ordering.
- Error handling.

A state snapshot must establish the complete current state.

State deltas must update the existing state correctly.

The frontend must not silently lose state when the connection is interrupted.

## 8.6 Reliability requirements

Implement:

- Connection lifecycle handling.
- Loading states.
- Error states.
- Retry behavior where appropriate.
- Duplicate event protection where necessary.
- Correct run termination.
- Cleanup of event subscriptions.
- Safe handling of malformed events.

Do not assume every agent execution succeeds.

## 8.7 Human-in-the-loop

If the product requires human approval:

- Clearly identify the pending action.
- Explain what the agent wants to do.
- Provide approve and reject actions.
- Display the outcome.
- Handle cancellation and errors.
- Never imply an action has been approved before receiving confirmation.

## 8.8 AG-UI implementation stages

1. Study official AG-UI documentation.
2. Audit the existing backend.
3. Verify framework compatibility.
4. Document the integration architecture.
5. Build a minimal proof of concept.
6. Verify streaming.
7. Verify lifecycle events.
8. Verify tool events.
9. Verify state synchronization.
10. Integrate with actual product workflows.
11. Add error and reconnection handling.
12. Perform end-to-end testing.

Do not implement all possible AG-UI capabilities just because they exist.

Build only what the application needs.

---

# 9. Phase 6: Frontend Implementation

Implement the interface in controlled stages.

## 9.1 Global application shell

Review and improve:

- Navigation.
- Sidebar.
- Header.
- Main content layout.
- Responsive structure.
- Theme behavior.
- Global typography.
- Shared overlays.
- Global notifications.

Keep the shell consistent throughout the application.

## 9.2 Page-by-page implementation

For each page:

1. Understand the page's purpose.
2. Inspect its existing implementation.
3. Identify user workflows.
4. Define the layout.
5. Identify reusable components.
6. Select appropriate libraries.
7. Implement the visual structure.
8. Connect real functionality.
9. Add interaction states.
10. Verify responsive behavior.
11. Test accessibility.
12. Update documentation.

Do not redesign unrelated pages while implementing a specific feature.

## 9.3 Reusable component architecture

Create reusable components when there is a clear reuse case.

Avoid:

- Giant components.
- Excessive abstraction.
- Unnecessary wrapper components.
- Over-engineered component APIs.
- Duplicate implementations.
- Components with too many unrelated responsibilities.

Use clear naming and predictable component interfaces.

## 9.4 Component quality

Every interactive component must support appropriate:

- Default state.
- Hover state.
- Focus state.
- Active state.
- Disabled state.
- Loading state.
- Error state.
- Empty state.

Not every component needs every state, but the relevant ones must be implemented.

---

# 10. Phase 7: Interaction and Motion Quality

Use animation intentionally.

Evaluate Motion or the project's existing animation solution before introducing a new one.

Use animation for:

- Page transitions.
- Dialogs and drawers.
- Expandable sections.
- Status changes.
- Hover feedback.
- Loading feedback.
- Interactive elements.

Requirements:

- Smooth but restrained transitions.
- No unnecessary movement.
- No layout shifts.
- No excessive spring effects.
- No animation that blocks interaction.
- Reduced-motion support.
- Good performance on lower-powered devices.

Use Number Flow only for meaningful numerical changes.

Use Vaul for suitable drawer interactions.

Use Sonner for meaningful feedback.

Do not create custom implementations when a mature specialist library already solves the problem well.

---

# 11. Phase 8: Responsive and Accessibility Requirements

The interface must work on:

- Desktop.
- Laptop.
- Tablet.
- Mobile.

Test real content, not only ideal placeholder content.

Check:

- Overflow.
- Navigation collapse.
- Touch targets.
- Drawer behavior.
- Input sizing.
- Long text.
- Large numbers.
- Empty content.
- Small screens.
- Keyboard navigation.
- Focus visibility.
- Semantic HTML.
- Screen reader labels.
- Color contrast.
- Reduced motion.

Do not assume that a desktop layout automatically becomes responsive.

---

# 12. Phase 9: Testing and Verification

A visual change is not complete merely because it looks correct in a screenshot.

For each implementation phase, verify:

## Functional

- Buttons work.
- Links work.
- Navigation works.
- Forms validate correctly.
- Drawers open and close.
- Dialogs behave correctly.
- Toasts appear appropriately.
- API requests work.
- Loading and error states work.
- AG-UI events are handled correctly where integrated.

## Visual

- Layout consistency.
- Typography.
- Spacing.
- Colors.
- Alignment.
- Responsive behavior.
- Component states.
- Motion quality.

## Technical

- Build succeeds.
- Lint succeeds where configured.
- No avoidable console errors.
- No missing keys or hydration issues.
- No broken imports.
- No unused dependencies introduced.
- No accidental backend changes.

Run the project's existing validation commands.

Do not invent test commands without checking `package.json`.

If a check cannot be run, record why.

---

# 13. Agent Session and Context Management Protocol

This section is mandatory.

The agent must preserve useful project context across sessions.

## 13.1 Before starting a session

Read:

1. `AGENT_GUIDE.md`
2. `PROJECT_CONTEXT.md`
3. `ARCHITECTURE.md`
4. `DESIGN_SYSTEM.md`
5. `COMPONENT_REGISTRY.md`
6. `DECISIONS.md`
7. `PROGRESS.md`

Then identify the exact next task.

Do not restart completed work.

## 13.2 Before making changes

- Inspect the relevant files.
- Understand existing dependencies.
- Identify affected components.
- Check existing design conventions.
- Check whether a reusable solution exists.
- Determine the expected verification method.

## 13.3 During implementation

Work in small, logical units.

Avoid changing unrelated files.

After each meaningful unit:

- Verify the result.
- Record changed files.
- Record important decisions.
- Update progress.

## 13.4 At the end of a session

Update `PROGRESS.md` with:

```markdown
## Latest Session

Date:
Current Phase:
Completed:
- ...

Files Modified:
- ...

Dependencies Added:
- ...

Verification:
- ...

Known Issues:
- ...

Next Task:
- ...

Important Context for Next Agent:
- ...
```

Also update:

- `DECISIONS.md` if a meaningful decision was made.
- `COMPONENT_REGISTRY.md` if components were added or changed.
- `DESIGN_SYSTEM.md` if visual tokens or rules changed.
- `ARCHITECTURE.md` if architecture changed.
- `PROJECT_CONTEXT.md` if project facts changed.

## 13.5 Never lose context

Do not rely on chat history as the only source of truth.

The repository documentation must be sufficient for another agent to continue work without needing the previous conversation.

Do not overwrite useful historical decisions.

Do not mark unfinished tasks as complete.

---

# 14. Implementation Phases and Completion Gates

Follow this order:

| Phase | Work | Completion condition |
|---|---|---|
| 0 | Repository audit | Existing product understood |
| 1 | Agent documentation | All required docs created |
| 2 | Design system | Visual rules documented |
| 3 | Library strategy | Dependencies and roles decided |
| 4 | Skill setup | Library-selection workflow ready |
| 5 | AG-UI research and integration | Required agent communication works |
| 6 | Frontend implementation | Target pages and components implemented |
| 7 | Interaction polish | Relevant interactions verified |
| 8 | Responsive/accessibility | Supported screen sizes checked |
| 9 | Final validation | Build and relevant tests pass |

**Do not skip completion gates.**

If a phase is blocked by missing backend functionality, document the blocker and continue with independent work where possible.

Do not claim that a phase is complete merely because its code has been written.

---

# 15. Dependency Management Rules

Before adding any package:

1. Inspect the existing dependency.
2. Check compatibility with the current framework.
3. Check whether an existing package already solves the problem.
4. Read official installation instructions.
5. Consider bundle size.
6. Consider maintenance.
7. Consider accessibility.
8. Consider whether the package is necessary.

Do not install every library mentioned in this document.

The objective is a coherent product, not a large `package.json`.

Use the existing package manager and lockfile.

Do not change package managers without authorization.

Do not upgrade major framework versions without a documented reason and explicit approval.

---

# 16. Git and Change Safety

Before modifying existing code:

- Inspect the current Git status.
- Identify existing uncommitted changes.
- Never discard the user's changes.
- Do not run destructive commands without authorization.
- Do not reset branches.
- Do not overwrite configuration files blindly.
- Do not commit or push unless explicitly requested.

Keep changes focused and reversible.

---

# 17. Agent Restrictions

The following are strict requirements:

1. Never rewrite the entire application unnecessarily.
2. Never replace a working architecture without justification.
3. Never install dependencies blindly.
4. Never add visual effects simply for decoration.
5. Never invent backend functionality.
6. Never expose secrets or environment variables.
7. Never hardcode API credentials.
8. Never silently remove existing functionality.
9. Never ignore build errors.
10. Never claim unverified success.
11. Never duplicate existing components unnecessarily.
12. Never make unrelated design changes.
13. Never skip documentation updates.
14. Never assume previous agent context is available.
15. Never implement AG-UI without understanding the existing backend.

If a task is ambiguous, inspect the repository and available documentation first. Ask a question only when a missing decision genuinely blocks safe progress.

---

# 18. Final Definition of Done

The project is considered complete when:

- The existing application architecture remains stable.
- The design system is documented and consistently applied.
- Shared components are reusable and well organized.
- Specialist libraries are used where they genuinely improve the experience.
- The UI does not resemble an untouched component-library template.
- Interactions are functional.
- Loading, error, success, and empty states are handled appropriately.
- Responsive behavior is verified.
- Accessibility has been considered and tested.
- AG-UI works for the actual agent workflows that require it.
- No fake agent behavior is presented as real.
- Build and relevant tests pass.
- Documentation reflects the final implementation.
- Another coding agent can continue the project using `docs/` alone.

---

# 19. Initial Execution Instructions

Start by executing **Phase 0 only**.

Your first task:

1. Inspect the complete existing repository structure.
2. Read package configuration and identify the current stack.
3. Inspect existing frontend pages and components.
4. Understand the product's purpose and current functionality.
5. Audit current styling and UI libraries.
6. Identify the existing backend and agent architecture.
7. Check existing Git changes.
8. Write the initial repository audit.
9. Create the `docs/` directory.
10. Create the initial documentation files with accurate findings.

Do not start a full redesign during this first phase.

Do not install a large set of dependencies.

Do not change existing application behavior.

Once Phase 0 is complete, update `PROGRESS.md` and provide a concise audit report covering:

- What currently exists.
- What should be preserved.
- What needs improvement.
- What dependencies are already available.
- What AG-UI integration would require.
- What the recommended next phase is.

Then proceed phase by phase, respecting the completion gates.

**Final instruction: Build a product, not a collection of pretty components. Every technical and visual decision must contribute to usability, consistency, reliability, or product identity.**