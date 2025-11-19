# Frontend Functionality Roadmap

Date: 2025-11-17  
Owner: ADK IDE Team  
Scope: Bridge the remaining ADK requirements (Req 5–16) with clear frontend deliverables.

## Objectives
- Provide a single roadmap for UI functionality that is still missing or incomplete.
- Map each feature to the specific requirements and backend capabilities.
- Offer phased delivery guidance, including blockers and telemetry/testing needs.

## Phase 1 – Trust & Insight Surfaces (Q4 2025)

| Feature | Requirements | Description | Notes |
| --- | --- | --- | --- |
| Policy Guardrail Center | Req 5 | Toast + panel showing results of `before_model`, `before_tool`, `after_tool` callbacks; includes remediation suggestions. | Spec drafted in `docs/development/policy-guardrail-center-spec.md`; backend streaming + UI implementation pending. |
| Observability Dashboard | Req 13 & 15 | Real-time timeline of OpenInference traces, session.state diff viewer, voice activity meter for Talk & View. | UI + store implemented. Next: wire to `/api/observability/*` + tracing stream per spec. |
| Memory Explorer | Req 11 | Tree/grid UI for MemoryService namespaces, search, artifact previews, pin-to-session shortcuts. | UI + store implemented. Requires MemoryService API endpoints + semantic search integration. |
| View Mode Switcher | Req 14 & UX simplification | Status-bar toggle + quick pick for Advanced/Voice/Minimal modes with accessible labeling. | Implemented via `AdkModeStatusContribution`; extend with layout/state cues. |
| Talk & View Pane (MVP) | Req 14–17 | Dedicated Talk & View widget with timeline, preview, and latency HUD using `data-test-id` hooks. | Implemented via `AdkTalkViewWidget`; auto-opens in Voice mode. Next: wire to BIDI streams per `docs/development/talk-view-streaming-spec.md`. |

## Phase 2 – Collaboration & Delivery (Q1 2026)

| Feature | Requirements | Description | Notes |
| --- | --- | --- | --- |
| Collaboration Console | Req 8 & 9 | Shared workspace status, RBAC roles, presence indicators, audit log timeline with export. | Hook into `services/rbac.py` & `audit.py`. |
| Build & Deploy Board | Req 10 | UI to configure, trigger, and monitor Build Orchestration Agent, Dependency Manager, Deployment Agent; includes dependency diff warnings. | Requires pipeline APIs (Azure DevOps or internal runner) to expose status. |
| Tool Catalog & Integrations | Req 12 | Discover/OpenAPIToolset import, Langchain/LiteLLM config forms, FunctionTool registration wizard. | Build on docs from `ADK_TOOLS_INTEGRATIONS_GUIDE.md`. |

## Phase 3 – Talk & View Experience (Q1–Q2 2026)

| Feature | Requirements | Description |
| --- | --- | --- |
| Dual-mode Conversation Pane | Req 14 | Split Traditional vs Talk & View tabs with SSE streaming, BIDI controls (push-to-talk, interrupt). |
| Voice Latency HUD | Req 16 | Display TTFT, end-to-end latency, fallback state; includes manual retry button. |
| Live HTML/Artifact Preview | Req 17 (extensions) | Embed artifact preview inside Talk & View so voice users can see generated web experiences without leaving the conversation. |

## Phase 4 – Quality & Automation (Rolling)

- **Testing:** Cypress & Playwright suites for each feature, tying case IDs back to requirements (`docs/development/experience-first-user-testing-plan.md`).
- **Telemetry:** Standard tracing spans (`ui.policy_guardrail`, `ui.observability.timeline`, etc.) for dashboards and CI gating.
- **Simplification Alignment:** Adhere to `frontend-simplification-plan.md` (metadata-driven widgets, layout presets, shared toolbars).

## Dependencies & Risks
- Backend streaming endpoints for policies, traces, memory search.
- WebSocket throughput for Talk & View multi-modal data.
- Azure DevOps or internal pipeline APIs for build/deploy board.

## Next Actions
1. Draft detailed specs (wireframes + API contracts) for Policy Guardrail Center and Observability Dashboard.
2. Define Memory Explorer API shape with backend team (list/search/pin endpoints).
3. Update `docs/development/MILESTONES.md` with Phase 1 entries once specs are approved.
4. Finalize Talk & View streaming contract (`docs/development/talk-view-streaming-spec.md`) and begin backend/client implementation.
5. Review & implement Policy Guardrail Center spec (`docs/development/policy-guardrail-center-spec.md`) – store + widget in place; needs backend event stream + ack/escalate endpoints.
6. Implement Observability Dashboard per `docs/development/observability-dashboard-spec.md` (timeline, metrics, state inspector) – initial UI/store done; connect to tracing APIs next.
7. Implement Memory Explorer per `docs/development/memory-explorer-spec.md` – UI/store done; integrate MemoryService REST + search.
8. Plan Phase 2 (Collaboration Console, Build/Deploy Board, Tool Catalog) once backend contracts are defined.

