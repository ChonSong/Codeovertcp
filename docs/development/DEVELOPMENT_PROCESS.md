---
owner: ADK Platform Engineering
status: In Progress
last_updated: 2025-11-19
---

# ADK IDE Development Process

## TL;DR
- ADK IDE replaces the legacy VSCodium footprint; identity, README, and architecture docs are already aligned.
- Current focus is migrating build, dependency, and CI flows while capturing decisions in this process note.
- Environment details (including auto-approved commands such as `rmdir *`) now live in `DEV_ENVIRONMENT.md`; this file tracks the end-to-end delivery path.

## Overview

### Goals
- Deliver a multi-agent ADK IDE experience with clear ownership, repeatable workflows, and auditable decisions.
- Remove residual VSCodium-era tooling, docs, and naming so new contributors ramp quickly.
- Keep platform alignment with the requirements defined in `../adk/adk%20implementation%20requirements.txt`.

### Scope
- Documentation and communication of the development lifecycle from discovery through release.
- Definition of milestone gates, owner expectations, and decision checkpoints.
- Cross-linking to specifications, environment notes, and changelogs instead of duplicating content.

### Milestones
1. **Identity & Documentation Refresh** (✅ Complete – 2025-11-04)  
   README, architecture, and setup guides migrated to ADK IDE context.
2. **Environment & Build System Realignment** (🟡 In Progress)  
   Replace legacy build scripts, create reproducible local environment, and track approved commands in `DEV_ENVIRONMENT.md`.
3. **Dependencies & CI/CD Migration** (🟣 Planned)  
   Update package manifests, requirements, and GitHub Actions to match the ADK stack.

## Workflow
1. **Discovery** – Analyze requirements (`../../.kiro/specs/adk-ide-implementation/requirements.md`) and capture open questions before committing scope.
2. **Planning** – Define implementation slices, owners, and acceptance criteria; document major decisions here and in specs.
3. **Implementation** – Build features in short iterations, referencing the environment note for tooling constraints.
4. **Validation** – Run automated tests, manual experience reviews, and observability checks prior to merge.
5. **Release & Follow-up** – Tag releases, update changelog or git history, and log retro actions for the next cycle.

## Tooling
- See `DEV_ENVIRONMENT.md` for auto-approved commands, environment variables, and security guidance.
- Architecture and integration details: `../adk/ADK_ARCHITECTURE.md`, `../adk/ADK_INTEGRATION_REFERENCE.md`.
- Specifications and task trackers: `../../.kiro/specs/adk-ide-implementation/design.md` and `tasks.md`.

## Risks
- **Legacy references** may persist in hidden scripts or docs, confusing contributors.
- **Incomplete CI migration** could block releases or hide regressions.
- **Overuse of auto-approved commands** without validation may delete critical assets (mitigated via the environment guidelines).

## Open Questions
- Which team owns DevOps support for the ADK IDE pipeline post-migration?
- What metrics define readiness for external beta of the IDE?
- Do we need additional automation around dependency verification before we flip the CI pipeline?

## Change History
- Major history stays in git commits and release notes; use commit tags referencing this file when updating milestones or workflow definitions.

## References
- [ADK Implementation Requirements](../adk/adk%20implementation%20requirements.txt)
- [Project Transformation Analysis](PROJECT_TRANSFORMATION_ANALYSIS.md)
- [ADK IDE Requirements Spec](../../.kiro/specs/adk-ide-implementation/requirements.md)
- [ADK IDE Development Environment](DEV_ENVIRONMENT.md)