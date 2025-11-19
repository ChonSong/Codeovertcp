# Experience-First Automated User Testing Plan

## Selected Plan

Adopt an **Experience-First CI/CD-Integrated User Testing Plan** that builds on the existing ADK multi-agent architecture and documentation set to deliver the best possible user experience. The plan prioritizes automated E2E coverage inside the pipeline while keeping UX-first measurements and qualitative signals at the center.

## Goals & Success Metrics

- Deliver user journeys that feel instant, stable, and intuitive across voice-first and IDE surfaces.
- Achieve 95%+ automated coverage of critical user journeys (onboarding, coding, deployment, voice commands).
- Reduce UX regressions escaping to production by 80% via continuous test gates.
- Provide actionable UX telemetry (task time, perceived latency, error rates) for every CI run.

## Guiding Principles

- **User Experience First:** Each automation artifact maps to a real user persona and measures user-centric SLAs.
- **Maximize Existing Resources:** Reuse ADK agent workflows, current docs, Theia frontend assets, and infrastructure.
- **Best-Practices Alignment:** Follow the CI/CD, flakiness mitigation, locator strategy, and POM guidance from the provided implementation summary.
- **Security & Compliance:** Maintain Google Cloud credential handling, sandboxing, and ADK policies already present in the repo.

## Implementation Phases Overview

- Phase 1: Baseline Assessment – map current coverage, tag critical flows, add UX metrics.
- Phase 2: Scenario Design – persona-driven specs tied to requirements.
- Phase 3: Framework Strategy – Cypress + Playwright, POM, stable locators.
- Phase 4: CI/CD Integration – multi-stage pipeline, artifact publishing.
- Phase 5: Stability & Feedback – telemetry, alerts, nightly runs.

Detailed steps below.

## Implementation Phases

### Phase 1 – Baseline Assessment

1. Inventory current tests (`tests/`, `docs/adk` guidance) to map coverage gaps.
2. Tag user-critical flows in existing code (e.g., `data-cy` attributes in Theia UI).
3. Define UX metrics and add tracing hooks via `src/adk_ide/observability`.

### Phase 2 – UX-Centric Scenario Design

1. Create personas/workflows (voice-first creator, enterprise developer, reviewer).
2. Draft behavior specs (BDD-style) that tie to requirements in `docs/adk/ADK_IMPLEMENTATION_REQUIREMENTS`.
3. Document acceptance criteria inside this plan and future spec files.

### Phase 3 – Automation Framework Strategy

1. Standardize on **Cypress** for rapid UI/E2E loops and **Playwright** for cross-browser validation, leveraging the summary’s wait/retry capabilities.
2. Introduce Page Object Modules for Theia UI components and ADK agent panels.
3. Implement stable locators via custom `data-test-id` attributes; avoid brittle selectors.

### Phase 4 – CI/CD Integration

1. Extend Azure Pipelines YAML to add stages: lint → unit → Cypress smoke → Playwright regression → deployment.
2. Cache dependencies to keep CI fast (≤10m); fail fast on UX-critical regressions.
3. Publish artifacts (videos, screenshots, traces) for every run to Azure storage.

### Phase 5 – Stability, Observability, and Feedback

1. Embed automatic waiting, retries, and DOM synchronization per summary tactics.
2. Pipe test telemetry into existing tracing (`observability/tracing.py`) for trend dashboards.
3. Schedule nightly full-suite runs plus PR-gated smoke tests; alert directly in Slack or Teams.

## Requirement Alignment

| UX Plan Component | Requirements Covered |
| --- | --- |
| Multi-agent-aware personas & workflows | Req 1 (MAS), Req 6-8 (IDE capabilities & UI) |
| Secure telemetry hooks and sandboxed test execution | Req 2 (CEA security), Req 5 (policy enforcement) |
| Session-aware fixtures & artifact storage | Req 3 (SessionService), Req 11 (Memory/Artifact services) |
| LoopAgent-driven refinement of test suites | Req 4 (workflow orchestration) |
| CI/CD policy gates, security scans, audit artifacts | Req 5, Req 9 (collaboration & compliance), Req 10 (build/deploy) |
| Voice-first and Talk/View scenario coverage | Req 14-16 (multimodal interaction, low-latency voice) |
| HTML preview interaction tests | Req 17 (HTML editing & preview) |
| Trace exports & Observability Dashboard validation | Req 13 & 15 (observability, trajectory visualization) |
| OpenAPI/LangChain tool mocks for integration tests | Req 12 (advanced tool integrations) |

## Resource Utilization Plan

- **Docs & Requirements:** Link every test case to sections in `docs/adk` and `docs/development` to ensure requirement traceability.
- **Agents & Services:** Use the Navigation, Code Writer, and Workflow agents to auto-generate fixtures, reduce boilerplate, and analyze failures.
- **Infrastructure:** Reuse Docker Compose and Theia dev server for local repro; leverage Azure DevOps pipelines already described in the summary.
- **Security Assets:** Keep `.env` secrets untouched; rely on existing RBAC and audit services during test runs.

## Risk Management

- **Test Flakiness:** Mitigated via auto-waiting, deterministic data seeds, and contract mocks.
- **Runtime Drift:** Nightly pipeline enforces dependency lockfile integrity.
- **UX Drift:** Regular review of telemetry dashboards plus quarterly manual UX audits.

## Next Steps

1. Translate this plan into actionable epics in `docs/development/MILESTONES.md`.
2. Kick off discovery tickets for locator refactors and telemetry hooks.
3. Expand the new Cypress scaffold (`theia-fresh/cypress`) beyond the Voice-First smoke spec to cover onboarding, artifact management, and workflow orchestration flows.
4. Build Playwright regression suites (`theia-fresh/playwright/tests`) for Talk & View, HTML Studio, and view-mode switching across Chromium/Firefox/WebKit.

This plan aligns automation investments with user experience excellence while extracting maximum value from the existing ADK IDE assets and documentation.

