# HTML Editor Implementation Plan (Requirement 17)

## Goals

- Deliver a first-class HTML authoring experience inside ADK IDE that satisfies Requirement 17 (HTML editing, preview, validation, AI assistance).
- Reuse existing ADK assets (Monaco editor, ArtifactService, ADKService) to minimize new surface area.
- Ensure UX automation readiness with `data-test-id` hooks and telemetry for the Experience-First testing plan.

## Feature Breakdown

| Feature | Description | Requirement Mapping |
| --- | --- | --- |
| HTML Editor Widget | Monaco editor configured for HTML/CSS/JS with syntax highlighting, code completion, formatting | Req 17.1, 17.5, 17.6 |
| Split Pane Layout | Side-by-side editor + preview with resizable divider and manual refresh toggle | Req 17.3, 17.10 |
| Live Preview | Embed sandboxed mini-browser or custom iframe that renders HTML assets and auto-refreshes on save | Req 17.2, 17.8, 17.11, 17.16 |
| Artifact Integration | Persist files via `tool_context.save_artifact`, load via ArtifactService, show history | Req 17.12, 17.13 |
| Embedded Assets Support | Honor inline CSS/JS, highlight script errors, surface logs in a console pane | Req 17.9, 17.11 |
| AI Assistance | Connect to Developing Agent commands for snippet generation and quick fixes | Req 17.7 |
| Automation Hooks | Apply `data-test-id` attributes to every control (tabs, preview, refresh) | Experience-first test plan |

## Technical Approach

1. **Widget Skeleton**
   - Add `AdkHtmlEditorWidget` extending `ReactWidget` (preferred) under `packages/adk-ide/src/browser`.
   - Register via frontend module so it appears in the Theia view registry with icon + label.
   - Maintain internal state: active file, unsaved changes, live preview toggle.

2. **Editor Pane**
   - Embed Monaco with language detection (`html`, `css`, `javascript`) and enable code completion using existing ADKService providers.
   - Provide toolbar actions: format, toggle auto-preview, run accessibility check, open artifact list.

3. **Preview Pane**
   - Reuse `MiniBrowserContent` through an embedded widget or create a lightweight iframe with sandbox attributes.
   - Implement auto-refresh with debounced save events; expose manual refresh button for large files.
   - Surface console output/errors in a collapsible log area.

4. **Artifact & Session Handling**
   - On save, call ADK backend to persist HTML/CSS/JS as linked artifacts; maintain latest artifact ID in `session.state`.
   - Provide quick history list for rollback and preview older renders.

5. **AI-Aided Flows**
   - Integrate Developing Agent prompts (e.g., “Generate hero section”) via contextual buttons.
   - Offer voice command hooks mapped to ADKService `handleVoiceCommand` for “preview,” “format,” “publish.” *(Voice command for opening HTML Studio delivered via `ADKService.openHtmlEditorView` on 2025-11-17.)*

6. **Testing & Telemetry**
   - Add Cypress test spec covering create → edit → preview flow referencing requirement IDs.
   - Emit tracing spans (`html_editor.render`, `html_editor.preview`) to feed Observability dashboards.
   - Capture key UX metrics (render latency, error count) for CI gating.

## Milestones

1. Scaffold widget + registration; render static split pane.
2. Wire Monaco editor + artifact save/load.
3. Implement preview iframe with sandboxing + live refresh.
4. Add AI assistance + voice hooks.
5. Instrument telemetry + add `data-test-id`s.
6. Ship Cypress smoke + Playwright regression cases.

## Dependencies & Risks

- Requires access to ADKService endpoints for artifacts and AI prompts.
- Preview sandbox must enforce CSP to avoid escaping (align with existing mini-browser policies).
- Voice commands depend on Talk & View low-latency guarantees; ensure graceful fallback to Traditional mode.

## Next Actions

1. Create `AdkHtmlEditorWidget` file following this plan.
2. Update frontend module to register the widget and add menu/command for opening it.
3. Extend requirement references in `.kiro/specs/...` once implementation lands.
4. Add automation tasks to `docs/development/MILESTONES.md` referencing Requirement 17.

