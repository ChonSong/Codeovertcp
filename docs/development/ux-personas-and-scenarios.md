# UX Personas & Experience-First Scenarios

This document expands Phase 2 of the Experience-First Automated User Testing Plan by defining key personas, their end-to-end journeys, and acceptance criteria that tie directly to the ADK IDE requirements.

## Persona Overview

1. **Voice-First Creator (VFC)**
   - Relies on Talk & View mode for hands-free coding, previewing, and deployment.
   - Prioritizes low-latency voice interactions, real-time previews, and uninterrupted creative flow.
2. **Enterprise Developer (ED)**
   - Works on large, secure projects with multi-agent collaboration and policy guardrails.
   - Demands traceability, RBAC, audit trails, and stable CI/CD handoffs.
3. **Reviewer & Observer (RO)**
   - Audits agent reasoning, session telemetry, and compliance adherence.
   - Focuses on Observability Dashboards, OpenInference traces, and memory-state insights.

## Scenario Catalogue

| Persona | Scenario | Requirements |
| --- | --- | --- |
| VFC | Hands-free project bootstrap via Talk & View | Req 14-17 |
| VFC | Live HTML editing with Preview Pane voice commands | Req 6-8, 17 |
| VFC | Voice-interrupted deployment rollback | Req 10, 14-16 |
| ED | Secure multi-agent code refactor with RBAC | Req 1-5, 9 |
| ED | CI/CD run with Cypress smoke and Playwright regression | Req 4, 5, 9, 10 |
| ED | Artifact-backed HTML/CSS/JS generation + preview | Req 3, 11, 17 |
| RO | Observability dashboard inspection during LoopAgent run | Req 4, 13, 15 |
| RO | Policy callback validation on unsafe inputs | Req 5 |
| RO | Memory retrieval audit via VertexAiRagMemoryService | Req 11 |

## Detailed Scenarios & Acceptance Criteria

### 1. VFC – Talk & View Bootstrap

**Flow:** User launches Talk & View, issues voice prompts to scaffold a project, reviews live preview, and interrupts agent output mid-stream.

- `Runner.run_live()` uses `speech_config` + `response_modalities=['AUDIO','TEXT']`.
- Gemini Live model returns sub-500 ms latency responses.
- Preview Pane updates as `tool_context.save_artifact` persists new files.
- HIA interruption halts CEA output immediately.

### 2. VFC – HTML Preview Iteration

- HTML editor provides syntax highlighting + AI suggestions.
- Auto-preview refreshes within 200 ms of file save; manual toggle available.
- Sandbox enforces same-origin policies per Req 17.16.
- Acceptance: no console errors, preview interactive controls respond under 100 ms.

### 3. ED – Secure Multi-Agent Refactor

- HIA delegates to DA via `EventActions.transfer_to_agent`.
- DA invokes CEA using BuiltInCodeExecutor with retries.
- Policy callbacks (`before_model`, `after_model`, `before_tool`, `after_tool`) log enforcement decisions.
- RBAC ensures ED can modify targeted workspace but cannot access restricted artifacts.
- Acceptance: successful refactor commit stored through Git Operations Agent; audit log entry created.

### 4. ED – CI/CD UX Gate

- Azure pipeline stages: `lint -> unit -> cypress:smoke -> playwright:regression -> deploy`.
- Cypress suite covers onboarding flow; Playwright validates Talk & View UI.
- Each stage publishes artifacts (videos/logs/traces) linked to requirements.
- Deployment blocked if UX metrics (latency, error budget) exceed thresholds.

### 5. RO – Observability Inspection

- Observability dashboard displays live OpenInference traces, session.state diffs, and ArtifactService inventories.
- RO replays LoopAgent trajectory, verifying `EventActions.escalate` states.
- Voice activity meter reflects HIA audio responses in Talk & View sessions.

## Traceability Matrix

| Requirement | Persona/Scenario |
| --- | --- |
| Req 1-4 | ED secure refactor, LoopAgent inspection |
| Req 5 | RO policy validation scenario |
| Req 6-8 | VFC HTML iteration |
| Req 9-10 | ED CI/CD UX gate |
| Req 11 | RO memory audit |
| Req 12 | Future: integration tests using OpenAPIToolset mocks |
| Req 13 & 15 | Observability dashboard inspection |
| Req 14-16 | VFC Talk & View flows |
| Req 17 | VFC HTML preview |

## Next Actions

1. Link each scenario to automated acceptance tests (Cypress, Playwright, API checks).
2. Add data attributes and telemetry hooks required to measure UX SLAs.
3. Integrate scenario IDs into `docs/development/MILESTONES.md` for sprint planning.

