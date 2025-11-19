# Frontend Simplification Plan

Date: 2025-11-17  
Owner: ADK IDE Team

## Goals
- Reduce redundant boilerplate across Theia widget registration and command wiring.
- Make it easier to add/remove surfaces without touching multiple files.
- Improve performance/readability by consolidating shared logic and styles.
- Provide a backlog for future simplifications (layout presets, modular panels, dependency trimming).

## Phase 1 (Complete)

| Item | Outcome |
| --- | --- |
| Metadata-driven view registry | `adk-frontend-contribution.ts` now loops over `ADK_VIEWS`, binding widgets/commands/menus in one place. Adding a new view only requires updating the config list. |
| Voice-triggered HTML Studio | `ADKService.openHtmlEditorView()` ensures Talk & View users can open the HTML editor without manual navigation, reducing UI friction. |

## Phase 2 (In Progress)

1. **Layout Presets**
   - Provide `adk-layout-presets.ts` to snap shell arrangements (Coding, Workflow, Observability).
   - Store presets in preferences for quick switching.

2. **Shared Toolbar Components**
   - Extract reusable toolbar/button components (format, preview toggles) used by HTML Studio, Workflow Builder, etc.
   - Enforce consistent `data-test-id` naming and accessibility labels.

3. **Lightweight Status Surface**
   - Combine policy guardrail output, session info, and agent telemetry into a single slim status bar to reduce extra widgets.

4. **CSS Consolidation**
   - Move ADK-specific variables to one file; de-duplicate gradients, spacing, and responsive breakpoints.

## Phase 3 (Backlog)

- Collapse redundant scripts in `theia-fresh/lib/index.html` into a small bootstrap module.
- Introduce lazy loading for rarely used widgets (Profiler, Workflow Builder) to speed initial load.
- Evaluate opportunity to convert heavy DOM-manipulation widgets into `ReactWidget`s for clearer state updates.
- Attach Observability and Memory Explorer panels only when enabled to keep default layout lean.

## Next Steps
1. Implement layout presets module and expose palette commands.
2. Create shared toolbar component + style tokens.
3. Draft backlog tickets for lazy loading and ReactWidget migration.

Tracking: update this document and `docs/development/MILESTONES.md` as phases progress.

