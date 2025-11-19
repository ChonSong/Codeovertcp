# Talk & View Streaming Contract (Draft)

*Date:* 2025-11-17  
*Owner:* Frontend & Platform (ADK IDE)  
*Scope:* Requirements 14–17 (Talk & View mode, multimodal streaming, HTML preview, latency HUD, session insights)

## Goals
1. Define the end-to-end schema for Talk & View sessions so the new UI pane can render real data.
2. Align backend WebSocket/BIDI payloads with frontend expectations (transcripts, interrupts, preview snapshots, latency metrics).
3. Ensure instrumentation hooks (OpenTelemetry/OpenInference) are built into the stream for observability dashboards.

## High-Level Architecture
```
┌──────────────┐        ┌──────────────────────────────────────────┐
│ Talk & View  │        │ ADK BIDI Gateway (Runner.run_live)       │
│ Widget (React│<──────>│  • WebSocket/BIDI tunnel to Gemini Live  │
│ + Theia)     │        │  • Session manager + stream multiplexer  │
└──────────────┘        │  • Emits structured events               │
                        └──────────────────────────────────────────┘
                                 │
                                 ▼
                     ┌────────────────────────┐
                     │ Observation Stack       │
                     │  (OpenTelemetry,        │
                     │   OpenInference, logs)  │
                     └────────────────────────┘
```

## Transport & Authentication
- **Protocol:** WebSocket endpoint `/api/talk-view/stream` (forward-compatible with gRPC BIDI once available).
- **Auth:** Bearer token (existing ADK session token) + optional `x-adk-session-id` header to resume context.
- **Reconnect:** Client should retry with exponential backoff; server resumes by replaying last N transcript events if `sessionId` is provided.

## Event Schema
All messages use JSON with envelope:
```json
{
  "eventId": "uuid",
  "sessionId": "tv_123",
  "timestamp": "2025-11-17T08:15:23.123Z",
  "type": "transcript|agentResponse|previewUpdate|latencyUpdate|stateDiff|control|error",
  "payload": { ... }
}
```

### Transcript Events (`type = transcript`)
```json
{
  "speaker": "user|agent",
  "text": "Rendered text chunk",
  "confidence": 0.94,
  "isFinal": true,
  "tokens": 42
}
```

### Agent Response Events (`agentResponse`)
- Includes incremental streaming chunks; final message flagged via `isFinal`.
- Optional `actions` array for follow-up suggestions or quick actions (e.g., “Re-run code”, “Open HTML preview”).

### Preview Updates (`previewUpdate`)
- Two modes:
  1. **Artifact reference:** `{ "artifactId": "art_123", "mimeType": "text/html" }` – UI loads content via ArtifactService.
  2. **Inline data:** `{ "html": "<!doctype html>..." }` – used for ephemeral previews.
- Include `source` metadata (e.g., `generatedBy: "DevelopingAgent"`).

### Latency Updates (`latencyUpdate`)
```json
{
  "ttftMs": 420,
  "endToEndMs": 1350,
  "status": "stable|degraded|recovering",
  "notes": "LLM fallback engaged"
}
```

### State Diff (`stateDiff`)
- Mirrors `session.state_delta` entries so the UI can populate the session-state insight card.
- Payload should be a JSON Patch (RFC 6902) or a lightweight diff object.

### Control Events (`control`)
- Examples: `{"action":"sessionStarted"}`, `{"action":"sessionStopped"}`, `{"action":"interruptAck"}`.
- Used to toggle UI buttons and display toast notifications.

### Error Events (`error`)
- Provide `code`, `message`, `retryable`, `details`.
- UI should surface errors in the insights column and allow manual retry.

## Frontend Responsibilities
- Maintain a `TalkViewSessionStore` (new service) that:
  - Connects/disconnects websockets.
  - Normalizes events into view models (timeline entries, preview cache, latency metrics).
  - Emits OpenTelemetry spans: `talk_view.session`, `talk_view.preview`, `talk_view.latency`.
- Update `AdkTalkViewWidget` to consume the store via React hooks or a thin adapter.
- Provide `data-test-id`s for timeline entries, latency values, and preview frames for Playwright assertions.

## Backend Requirements
- New `/api/talk-view/stream` endpoint in `src/adk_ide/websocket/handler.py` (or Runner wrapper).
- Ability to fan-out BIDI responses: parse Gemini Live streaming events and emit the normalized schema.
- Keep a rolling buffer of the last N events for reconnects.
- Hook policy callbacks/observability so Policy Guardrail Center & Observability Dashboard can ingest the same data.

## Security & Privacy
- Redact secrets via existing `security/callbacks.py` before emitting transcript events.
- Enforce per-session RBAC: only session participants can subscribe to the stream.
- Log start/stop events via `services/audit.py`.

## Testing & Telemetry
- Add mock WebSocket server for Cypress/Playwright to simulate Talk & View events.
- Extend CI to optionally run Playwright tests against the mock stream (flag-driven).
- Create OpenTelemetry dashboards for `talk_view.*` spans to monitor latency & errors.

## Open Questions
1. Do we need per-tenant throttling or concurrency limits?
2. How do we best represent multi-modal (future video) payloads—separate channels or base64 in `previewUpdate`?
3. Should we store session transcripts in MemoryService by default?

## Next Steps
1. Review schema with backend team; iterate on endpoint contract.
2. Implement `TalkViewSessionStore` and connect `AdkTalkViewWidget`.
3. Add mock streaming server + Playwright tests for transcript/preview/latency flows.

