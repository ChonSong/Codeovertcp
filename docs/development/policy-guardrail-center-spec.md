<The following is not verified and should be used at your own discretion>

# Policy Guardrail Center – Functional & API Spec

*Date:* 2025‑11‑17  
*Owner:* ADK IDE Security & UX  
*Requirements:* Req 5, Req 9 (compliance visibility), feeds Observability (Req 13/15)

## Objectives
1. Surface policy enforcement activity (before/after model/tool callbacks) directly in the IDE so developers know why actions were blocked or sanitized.
2. Provide remediation hints and escalation paths when policies fire.
3. Feed audit/compliance workflows (RBAC, compliance monitoring) with structured events.

## User Experience

### Entry Points
- **Status bar icon** (shield) indicates policy state (green = healthy, yellow = warnings, red = blocking).
- **View menu** entry: `ADK Policy Guardrail Center`.
- **Inline toast**: when a policy fires, show a toast with “View details…” link that opens the panel filtered to that event.

### Panel Layout
```
┌─────────────────────────────────────────────┐
│ Header: “Policy Guardrail Center”           │
│  - Filters: timeframe, severity, policy tag │
│  - Controls: Export, Clear                                     
├─────────────────────────────────────────────┤
│ Timeline (left column)                      │
│  • List of events w/ severity, source       │
│  • Clicking shows details                   │
│────────────────────────────────────────────│
│ Detail / Remediation (right column)         │
│  • Summary                                   │
│  • Policy rule metadata (ID, category)      │
│  • Impacted agent/tool                      │
│  • Suggested fixes / overrides              │
│  • Buttons: “Re-run with override”, “Escalate”, “Acknowledge” (if allowed)
└─────────────────────────────────────────────┘
```

### Severity Levels
- `info`: informational logging (e.g., PII scan success).
- `warn`: policy triggered but auto-remediated (e.g., redacted secret).
- `block`: execution/tool call prevented.

### User Actions
- Filter by policy, agent, severity.
- Download JSON/CSV summary for audits.
- Set “snooze” or “acknowledge” (if RBAC permits).
- Link out to documentation (policy ID → docs/adk/security…).

## Event Schema
Policy events originate from `security/callbacks.py` (before_model/tool, after_model/tool, after_tool). Standardize on:
```json
{
  "eventId": "uuid",
  "timestamp": "2025-11-17T09:12:45.000Z",
  "sessionId": "sess_123",
  "agentId": "DevelopingAgent",
  "tool": "BuiltInCodeExecutor",
  "policy": {
    "id": "secret-detection",
    "name": "Secret Detection",
    "category": "data_leak_prevention"
  },
  "severity": "block|warn|info",
  "action": "blocked|sanitized|allowed",
  "details": {
    "trigger": "AWS key pattern",
    "matchedText": "AKIA...",
    "recommendation": "Remove/shift to secrets manager"
  }
}
```

### Streaming vs. Polling
- Publish over a dedicated WebSocket channel (`/api/policy/events`) for near-real-time updates (same stack as Talk & View).
- Also persist to `services/audit.py` for historical query; the panel can request last N events on load.

## Backend Requirements
1. **Event Router:** Extend `security/callbacks.py` to emit normalized events to both audit log and the new WebSocket bus.
2. **API Endpoints:**
   - `GET /api/policy/events?limit=50&since=timestamp` – returns historical events.
   - `POST /api/policy/events/:id/acknowledge` – mark as acknowledged (RBAC check).
   - `POST /api/policy/overrides` – request override (if policy allows).
3. **RBAC:** Use `services/rbac.py` to gate who can view vs. acknowledge vs. override.
4. **Compliance Hooks:** mirror events to `services/audit.py` for long-term storage.

## Frontend Implementation Notes
- New widget `AdkPolicyGuardrailWidget` (React) with:
  - `PolicyEventStore` for WebSocket + REST integration.
  - Virtualized list for timeline (potentially dozens of events per session).
  - `data-test-id`s: `policy-panel`, `policy-event-row`, `policy-severity-badge`, etc.
- Integrate with mode/layout classes:
  - Minimal mode can hide the panel, but the status-bar badge still indicates issues.
  - Voice mode should pop an audio cue when severity ≥ warn (optional).
- Link to Observability Dashboard via “View trace” button (passes `eventId`).

## Integration with Benchmarks/Tests
- Cypress: simulate mock policy events (via mock WebSocket server) and ensure UI renders severity badges and detail cards.
- Playwright: run cross-browser test verifying status-bar badge color changes when events arrive.
- CI: during UX gate stages, run tests with mock stream injecting block + warn events.

## Telemetry & Metrics
- Emit `policy.event_received`, `policy.event_acknowledged`, `policy.override_requested` spans (to feed Observability Dashboard).
- Track mean time to acknowledgment (MTTA) per severity for compliance reporting.

## Open Questions
1. Should we allow inline “re-run with mask” features, or push that to the agent?
2. How do we display aggregated stats over time (e.g., last 7 days per policy)?
3. Should we support custom policy categories configured per tenant?

## Next Steps
1. Backend: finalize event schema + implement WebSocket + REST endpoints.
2. Frontend: build `PolicyEventStore`, widget UI, status-bar badge, and toast integration.
3. Update `docs/adk/security/callbacks` to describe the spec for external contributors.

