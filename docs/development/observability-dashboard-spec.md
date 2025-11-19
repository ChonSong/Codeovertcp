<The following is not verified and should be used at your own discretion>

# Observability Dashboard – Spec (Req 13 & 15)

*Date:* 2025‑11‑17  
*Owner:* ADK Observability Working Group  
*Scope:* Req 13 (OpenInference tracing, eval tooling) & Req 15 (Talk & View observability dashboard, session state visualization)

## Objectives
1. Provide a dedicated panel that visualizes agent execution traces, events, and session state deltas in real time.
2. Give developers (and reviewers) insight into multi-agent reasoning steps, tool calls, and policy interactions.
3. Integrate with the new Talk & View pane (voice activity meter, session state view) so hands-free users can inspect what the MAS is doing.

## User Experience Summary

### Entry Points
- View menu: “ADK Observability Dashboard”.
- Links from Policy Guardrail events (“View Trace” button).
- Quick command: `ADK: Open Observability Dashboard`.

### Layout
```
┌───────────────────────────────┬─────────────────────────────┐
│ Timeline & Trace View         │  Session State & Metrics    │
│ - Swim lanes per agent/tool   │  - Current session.state    │
│ - Click to expand event       │  - State diff viewer        │
│ - Filter by severity, agent   │  - Talk & View voice meter  │
├───────────────────────────────┼─────────────────────────────┤
│ Metrics & Logs                │  Prompts & Responses        │
│ - Latency charts (TTFT, E2E)  │  - Latest prompts/outputs   │
│ - Policy events summary       │  - Copy-to-clipboard        │
│ - Export to JSON/OTEL         │  - Link to eval results     │
└───────────────────────────────┴─────────────────────────────┘
```

### Interaction Highlights
- Hover timeline events → show metadata (duration, inputs, outputs).
- Pin events to compare agent steps or identify hot spots.
- Filter by severity (error/warn/info) and component (HIA/DA/CEA/Policy/Tool).
- “Open in Observability Center” from talk view/guardrail panels jumps to the event.

## Data Model & API

### Streaming Source
- Reuse/extend `observability/tracing.py` to emit OpenTelemetry spans/events via WebSocket:
  - Endpoint: `/api/observability/stream?sessionId=...`
  - Each message is an OTLP-like JSON object with fields:
    ```json
    {
      "spanId": "abc",
      "traceId": "xyz",
      "name": "DevelopingAgent.loop_iteration",
      "startTime": "...",
      "endTime": "...",
      "attributes": {
        "agent": "DevelopingAgent",
        "tool": "BuiltInCodeExecutor",
        "status": "OK|ERROR",
        "durationMs": 320
      },
      "events": [
        {"name": "policy.before_tool", "attributes": {...}},
        {"name": "tool.request", "attributes": {...}}
      ]
    }
    ```

### REST Endpoints
- `GET /api/observability/traces?sessionId=...&limit=100` – returns recent spans/events for on-demand load.
- `GET /api/observability/session-state?sessionId=...` – returns current `session.state` + history of `state_delta` entries.
- `GET /api/observability/metrics?sessionId=...` – aggregated TTFT/E2E, policy counts, error rates.

### Backend Status (2025-11-18)
- Implemented via `src/adk_ide/observability/repository.py` (`ObservabilityRepository`) which stores capped trace/state/metric buffers per session and supports async subscribers.
- `main.py` now exposes REST endpoints (`/api/observability/traces`, `/api/observability/metrics`, `/api/observability/session-state`) plus `/api/observability/stream` WebSocket delivering initial snapshots and live updates.
- Demo data (`session-demo`) mirrors Talk & View workflows so the dashboard renders even before real OpenTelemetry ingestion lands.
- Repository methods (`emit_trace`, `emit_state_diff`, `update_metrics`) are now wired to Policy Guardrail events—`main.py` runs a background bridge that listens to `PolicyEventBus` and emits `PolicyGuardrailEvent` traces while bumping `policyCount` metrics—so the dashboard reflects guardrail activity in real time. Hooks remain ready for additional OTLP/eval feeds.
- Automated coverage lives in `tests/test_observability_api.py`, verifying REST and WebSocket behaviour.

## Frontend Implementation

### Widget: `AdkObservabilityWidget`
- Built as React-based widget with:
  - `ObservabilityStore` to consume WebSocket + REST data.
  - Virtualized timeline (e.g., `react-virtualized`) to display many spans without lag.
  - Diff viewer (reuse Monaco diff or JSON tree) for session state comparisons.
  - Voice activity component shared with Talk & View pane.

### UI Components
- **TraceTimeline**: multi-lane view with zoom & pan (time range controls).
- **MetricsPanel**: charts for TTFT, E2E latency, error rate, policy counts.
- **StateInspector**: current state + patch history (JSON diff).
- **PromptLog**: last N prompts/responses with search & copy.

### Data-test-ids
- `observability-panel`, `trace-event-row`, `trace-filter`, `state-diff-entry`, `metrics-ttft`, `voice-meter`.
- Ensure compatibility with Cypress/Playwright (tie into UX plan).

## Integration Points
- Links from Policy Guardrail Center / Talk & View: pass `traceId` or `sessionId` in query string to auto-scroll the timeline.
- Export to OTEL/JSON for offline analysis (download button).
- Hook into `docs/adk/ADK_TOOLS_INTEGRATIONS_GUIDE.md` for customizing OTEL collectors.

## Security / RBAC
- Only users with `observability:view` role see raw prompts/responses (others see sanitized view).
- State diffs should respect `policy callbacks` redactions (e.g., PII masked).

## Testing & Telemetry
- Unit: mock ObservabilityStore to ensure events render correctly.
- Cypress/Playwright: use mock WebSocket stream to simulate traces, check filters & detail view.
- CI gating: run a mock trace replay during UX gate to verify the widget loads without errors.

## Roadmap / Next Steps
1. Backend: finalize streaming API shape (OTLP-like JSON). Provide mock server for FE testing.
2. Frontend: implement ObservabilityStore, timeline UI, state inspector.
3. Connect metrics to `observability/tracing.py` (OpenTelemetry exporter).
4. Add documentation describing how to extend with custom spans/eval results.

