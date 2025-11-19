# Requirements Document

## Introduction

The ADK IDE Implementation project aims to create a comprehensive AI-powered Integrated Development Environment using Google's Agent Development Kit (ADK) primitives. This system will provide a high-density coding agent environment with multi-agent architecture, secure code execution, intelligent workflow orchestration, and enterprise-grade development capabilities.

### Maintenance Notes (2025-11-17)

- Requirement traceability is actively maintained via `docs/development/experience-first-user-testing-plan.md` (implementation phases + requirement matrix), `docs/development/ux-personas-and-scenarios.md` (persona scenarios mapped to requirement IDs), and `docs/development/html-editor-implementation-plan.md` (Requirement 17 execution plan).
- CI/CD UX automation work will reference requirement IDs directly in test metadata to keep this specification streamlined—no duplication of acceptance criteria outside this file.
- When acceptance criteria change, update this section with date + summary, then reflect the same IDs in the linked documents.

## Glossary

- **ADK**: Agent Development Kit - Google's open-source Python toolkit for building AI agents
- **HIA**: Human Interaction Agent - Central orchestrator agent that receives user inputs and manages task flow
- **DA**: Developing Agent - Specialized agent focused on code generation and project modification
- **CEA**: Code Execution Agent - Dedicated agent with BuiltInCodeExecutor as its sole tool for secure code execution
- **MAS**: Multi-Agent System - Architecture where multiple specialized agents collaborate
- **BuiltInCodeExecutor**: ADK's secure, sandboxed code execution environment
- **SessionService**: ADK service for managing conversational context and state persistence
- **ArtifactService**: ADK service for managing versioned binary data and files
- **LoopAgent**: ADK workflow agent that executes sub-agents iteratively until termination conditions
- **SequentialAgent**: ADK workflow agent that executes sub-agents in strict sequential order
- **EventActions**: ADK mechanism for signaling agent state changes and control flow
- **IDE Components**: Specialized agents providing traditional IDE functionality enhanced with AI

## Requirements

### Requirement 1

**User Story:** As a developer, I want a multi-agent system architecture so that different development tasks can be handled by specialized AI agents working collaboratively.

#### Acceptance Criteria

1. THE ADK_IDE_System SHALL implement a Human Interaction Agent as the central orchestrator
2. THE ADK_IDE_System SHALL implement a Developing Agent specialized for code generation and modification
3. THE ADK_IDE_System SHALL implement a Code Execution Agent with BuiltInCodeExecutor as its sole tool
4. WHEN a complex development task is received, THE HIA SHALL delegate to the DA via EventActions.transfer_to_agent
5. THE DA SHALL use AgentTool to invoke the CEA for secure code execution operations

### Requirement 2

**User Story:** As a developer, I want secure code execution capabilities so that I can run and test code safely within the IDE environment.

#### Acceptance Criteria

1. THE CEA SHALL use BuiltInCodeExecutor as its sole tool for all code execution operations
2. THE BuiltInCodeExecutor SHALL provide sandboxed execution with CPU and memory monitoring
3. THE BuiltInCodeExecutor SHALL block dangerous system operations and enforce resource limits
4. THE CEA SHALL configure the code_executor parameter with stateful execution enabled
5. THE CEA SHALL implement error_retry_attempts with a maximum of 2 retries for failed executions

### Requirement 3

**User Story:** As a developer, I want persistent context and state management so that my development session maintains continuity across interactions.

#### Acceptance Criteria

1. THE ADK_IDE_System SHALL use SessionService for managing conversational context
2. THE ADK_IDE_System SHALL share data between agents using session.state dictionary
3. THE LlmAgent SHALL use output_key parameter to automatically save responses to session.state
4. THE ADK_IDE_System SHALL use ArtifactService for managing non-textual data and files
5. THE ADK_IDE_System SHALL implement tool_context.save_artifact and tool_context.load_artifact methods

### Requirement 4

**User Story:** As a developer, I want advanced workflow orchestration so that development tasks can be executed with optimal efficiency and control patterns.

#### Acceptance Criteria

1. THE ADK_IDE_System SHALL implement the Iterative Refinement Pattern using LoopAgent
2. THE LoopAgent SHALL combine CodeWriterAgent and CodeReviewerAgent as sub_agents
3. THE ADK_IDE_System SHALL implement ParallelAgent for concurrent execution of independent analysis tasks
4. THE ADK_IDE_System SHALL implement SequentialAgent for deterministic pipeline execution
5. THE ADK_IDE_System SHALL support Custom Agents inheriting from BaseAgent for complex orchestration logic
6. WHEN acceptance criteria are met, THE CodeReviewerAgent SHALL return EventActions.escalate: True
7. THE ADK_IDE_System SHALL provide exit_loop tool for manual termination of iterative cycles

### Requirement 5

**User Story:** As a developer, I want comprehensive policy enforcement and security controls so that the system operates safely with complete input/output validation.

#### Acceptance Criteria

1. THE ADK_IDE_System SHALL implement before_tool_callback for pre-execution policy validation
2. THE before_tool_callback SHALL receive tool metadata and LLM-generated arguments for validation
3. WHEN policy violations are detected, THE before_tool_callback SHALL return custom dictionary to skip execution
4. THE ADK_IDE_System SHALL implement before_model_callback for input guardrail enforcement and surface results in the Policy Guardrail Center UI
5. THE ADK_IDE_System SHALL implement after_model_callback for output guardrail enforcement and response sanitization, with events streamed to frontend observers
6. THE ADK_IDE_System SHALL implement after_tool_callback for post-execution logging, compliance audit logging, and Policy Center visualization
7. WHEN unsafe inputs are detected, THE before_model_callback SHALL return immediate LlmResponse without LLM call and emit a blocking policy event accessible via the Policy Guardrail Center

**Implementation References (2025-11-18):**
- Guardrail callbacks & event bus: `src/adk_ide/security/callbacks.py`, `src/adk_ide/security/policy_event_bus.py`
- Policy Center UI/tests: `theia-fresh/packages/adk-ide/src/browser/adk-policy-widget.tsx`, `theia-fresh/cypress/e2e/observability-and-policy.cy.ts`
- Observability bridge: `main.py` background task pipelining `PolicyEventBus` events into `ObservabilityRepository` traces/metrics so guardrail activity is visible across the dashboard/Talk & View widgets.

### Requirement 6

**User Story:** As a developer, I want comprehensive IDE functionality so that I have all necessary development tools enhanced with AI capabilities.

#### Acceptance Criteria

1. THE ADK_IDE_System SHALL implement Code Editor Agent with syntax highlighting and autocompletion
2. THE ADK_IDE_System SHALL provide multi-language support for Python, JavaScript, TypeScript, Java, C++, Go, and Rust
3. THE ADK_IDE_System SHALL implement Debug Agent with breakpoint management and variable inspection
4. THE ADK_IDE_System SHALL implement Error Detection Agent with proactive bug identification
5. THE ADK_IDE_System SHALL implement Performance Profiler Agent with bottleneck identification

### Requirement 7

**User Story:** As a developer, I want intelligent code organization and navigation so that I can efficiently work with large codebases.

#### Acceptance Criteria

1. THE ADK_IDE_System SHALL implement Section Detection Agent for automatic code section identification
2. THE ADK_IDE_System SHALL support comment-based sections using standardized syntax patterns
3. THE ADK_IDE_System SHALL implement Smart Folding Agent with context-aware collapsing
4. THE ADK_IDE_System SHALL provide Navigation Assistant Agent with voice-controlled section jumping
5. THE ADK_IDE_System SHALL implement Code Map Agent with visual structure overview

### Requirement 8

**User Story:** As a developer, I want a modern web-based interface so that I can access the IDE from any browser with real-time collaboration features.

#### Acceptance Criteria

1. THE ADK_IDE_System SHALL integrate with ADK enterprise server infrastructure
2. THE ADK_IDE_System SHALL provide File Explorer Integration using ArtifactService
3. THE ADK_IDE_System SHALL implement multi-pane layout with configurable workspace
4. THE ADK_IDE_System SHALL provide embedded terminal with BuiltInCodeExecutor integration
5. THE ADK_IDE_System SHALL implement Multi-Developer Agent for simultaneous editing with conflict resolution

### Requirement 9

**User Story:** As an enterprise user, I want team collaboration and security features so that multiple developers can work together safely and efficiently.

#### Acceptance Criteria

1. THE ADK_IDE_System SHALL implement shared workspaces with role-based access control
2. THE ADK_IDE_System SHALL provide automated code standards enforcement
3. THE ADK_IDE_System SHALL implement Security Scanning Agent with continuous vulnerability assessment
4. THE ADK_IDE_System SHALL provide comprehensive audit trail logging for all code changes
5. THE ADK_IDE_System SHALL implement compliance monitoring against industry standards

### Requirement 10

**User Story:** As a developer, I want automated build and deployment capabilities so that I can efficiently manage the software development lifecycle.

#### Acceptance Criteria

1. THE ADK_IDE_System SHALL implement Build Orchestration Agent for complex build pipeline management
2. THE ADK_IDE_System SHALL provide Dependency Manager Agent with automatic package installation
3. THE ADK_IDE_System SHALL implement Asset Bundler Agent for web asset compilation and optimization
4. THE ADK_IDE_System SHALL provide Deployment Agent with automated deployment to multiple targets
5. THE ADK_IDE_System SHALL implement Git Operations Agent with comprehensive version control functionality

### Requirement 11

**User Story:** As a developer, I want long-term memory and knowledge management so that the system can recall information across sessions and leverage organizational knowledge.

#### Acceptance Criteria

1. THE ADK_IDE_System SHALL implement MemoryService for long-term knowledge persistence
2. THE ADK_IDE_System SHALL integrate VertexAiRagMemoryService for scalable knowledge retrieval
3. THE ADK_IDE_System SHALL provide load_memory tool for querying knowledge bases
4. THE ADK_IDE_System SHALL implement tool_context.search_memory for semantic knowledge retrieval
5. THE ADK_IDE_System SHALL maintain user-specific knowledge across multiple development sessions

**Implementation References (2025-11-18):**
- Backend APIs: `main.py` (`/api/memory/workspaces`, `/api/memory/entries`, `/api/memory/search`, `/api/memory/pin`, `/api/memory/pins/{session_id}`, `/api/memory/entries/{id}` with RBAC-aware deletion) backed by `src/adk_ide/services/memory_repository.py` + `MemoryService`.
- Frontend experience + data hooks: `theia-fresh/packages/adk-ide/src/browser/adk-memory-explorer-widget.tsx`, `theia-fresh/packages/adk-ide/src/browser/adk-memory-store.ts`, instrumentation per `docs/development/memory-explorer-spec.md`.
- Automated tests: `tests/test_memory_api.py`.

### Requirement 12

**User Story:** As a developer, I want advanced tool integration capabilities so that the system can seamlessly work with external APIs and services.

#### Acceptance Criteria

1. THE ADK_IDE_System SHALL implement OpenAPIToolset for automatic REST API tool generation
2. THE ADK_IDE_System SHALL support LangchainTool integration for third-party tool compatibility
3. THE ADK_IDE_System SHALL provide LiteLlm wrapper for multi-model support across different providers
4. THE ADK_IDE_System SHALL implement FunctionTool wrapping for custom Python functions
5. THE ADK_IDE_System SHALL support LongRunningFunctionTool for asynchronous operations with status tracking

### Requirement 13

**User Story:** As a developer, I want comprehensive observability and evaluation capabilities so that I can monitor system performance and continuously improve agent quality.

#### Acceptance Criteria

1. THE ADK_IDE_System SHALL implement OpenInference tracing for automated trace collection
2. THE ADK_IDE_System SHALL integrate with adk eval command line interface for systematic evaluation
3. THE ADK_IDE_System SHALL support Evalsets for conversational session evaluation datasets
4. THE ADK_IDE_System SHALL provide development UI for agent testing and debugging, including a real-time Observability Dashboard with OpenTelemetry/OpenInference timelines
5. THE ADK_IDE_System SHALL implement trajectory analysis for step-by-step reasoning visualization and expose it through the Observability Dashboard’s Trace Timeline

**Implementation References (2025-11-18):**
- Backend ingestion scaffolding: `src/adk_ide/observability/repository.py`, `main.py` (`/api/observability/traces`, `/api/observability/metrics`, `/api/observability/session-state`, `/api/observability/stream`)
- Frontend surfaces: `theia-fresh/packages/adk-ide/src/browser/adk-observability-store.ts`, `theia-fresh/packages/adk-ide/src/browser/adk-observability-widget.tsx`
- Specification: `docs/development/observability-dashboard-spec.md`
- Automated tests: `tests/test_observability_api.py`

### Requirement 14

**User Story:** As a developer, I want the IDE interface to support dedicated text-based (Traditional) and voice-based (Talk and View) interaction modes, so that I can choose the most efficient way to engage with the AI agents.

#### Acceptance Criteria

1. THE ADK_IDE_System SHALL provide a Traditional IDE Mode where the primary conversation is displayed as real-time streaming text output via Server-Sent Events (SSE) or WebSockets.
2. THE ADK_IDE_System SHALL implement a Talk and View Mode that leverages Bidirectional Streaming (StreamingMode.BIDI) for hands-free, real-time voice and viewing interactions.
3. WHEN operating in Talk and View Mode, THE HIA SHALL handle real-time multimodal inputs, including text, audio, and video feeds supplied by the user.
4. WHEN in Talk and View Mode, THE interface SHALL support responsive interruption so that user voice input can immediately halt the agent mid-response.

### Requirement 15

**User Story:** As a developer, I want comprehensive, real-time visualization of the Multi-Agent System's internal activity and session data, so that I can debug workflows and understand agent reasoning in depth.

#### Acceptance Criteria

1. THE Talk and View Mode UI SHALL provide an Observability Dashboard mirroring the ADK Development UI capabilities, accessible via the dedicated Observability widget.
2. THE Observability Dashboard SHALL display real-time execution flow using the OpenInference tracing already implemented in the system and show latency metrics for Talk & View sessions.
3. THE Observability Dashboard SHALL stream all raw Events generated by the ADK server (user input, model response, function calls, state updates) for step-by-step reasoning visualization within the timeline.
4. THE Observability Dashboard SHALL visualize the current `session.state`, including `state_delta` updates applied by agents or tools, with JSON diff views.
5. THE Observability Dashboard SHALL provide direct, real-time access to manage non-textual data stored via the ArtifactService (for example, logs or binary reports) through its session-state panel.
6. THE Talk and View Mode UI SHALL surface a voice activity meter that reflects HIA audio response volume during playback when the audio stream supplies metering data, sharing components with the Observability Dashboard.

**Implementation References (2025-11-18):**
- APIs & streaming: `src/adk_ide/observability/repository.py`, `main.py` observability endpoints/WebSocket.
- UI implementation: `theia-fresh/packages/adk-ide/src/browser/adk-observability-widget.tsx`, Talk & View integrations via `adk-talk-view-widget.tsx`.
- Automation hooks & documentation: `docs/development/observability-dashboard-spec.md`, `theia-fresh/cypress/e2e/observability-and-policy.cy.ts`.

### Requirement 16

**User Story:** As a developer, I want the core agent architecture configured for stable, low-latency voice interaction and prepared for multimodal streaming as it matures.

#### Acceptance Criteria

1. THE Human Interaction Agent SHALL be configured to use a Gemini model compatible with the Live API (e.g., `gemini-2.5-flash-live-001`).
2. THE ADK Runner SHALL initiate Talk and View sessions via `Runner.run_live()`.
3. THE RunConfig passed to `Runner.run_live()` SHALL specify `speech_config` (including language code) and include `"AUDIO"` within `response_modalities` to enable text-to-speech streaming.
4. THE Talk and View transport SHALL strive for sub-500 ms end-to-end voice latency to maintain natural responsiveness.
5. THE implementation SHALL include graceful fallback strategies and robust error handling acknowledging the experimental nature of BIDI streaming (including voice interruption).

### Requirement 17

**User Story:** As a developer, I want HTML viewing and editing capabilities so that I can create, edit, and preview HTML files with live updates in the IDE.

#### Acceptance Criteria

1. THE ADK_IDE_System SHALL provide an HTML Editor widget with syntax highlighting and code completion, implemented via `AdkHtmlEditorWidget`.
2. THE ADK_IDE_System SHALL implement live HTML preview that updates automatically as the user edits, with optional manual refresh and auto-preview toggles.
3. THE ADK_IDE_System SHALL support split-pane view with editor and preview side-by-side using the HTML Studio layout.
4. THE ADK_IDE_System SHALL integrate HTML file operations (create, open, save, delete) with the file system via ArtifactService helpers.
5. THE ADK_IDE_System SHALL provide HTML validation and error detection with inline markers (leveraging Monaco capabilities).
6. THE ADK_IDE_System SHALL support HTML formatting and beautification tools (Monaco formatting action / fallback trimming).
7. THE ADK_IDE_System SHALL enable AI-assisted HTML generation and modification through the Developing Agent, exposed via toolbar actions.
8. THE ADK_IDE_System SHALL provide a preview server endpoint for serving HTML files with proper MIME types and CORS headers.
9. THE ADK_IDE_System SHALL support embedded CSS and JavaScript within HTML files and run them inside the sandboxed preview frame.
10. THE ADK_IDE_System SHALL implement refresh controls for manual preview updates when auto-refresh is disabled.
11. THE ADK_IDE_System SHALL execute HTML, CSS, and JavaScript directly within the IDE preview, enabling interactive experiences (e.g., a snake game) without leaving the workspace.
12. THE DevelopingAgent SHALL generate the HTML, CSS, and JavaScript files required for interactive web experiences and surface them via the preview frame.
13. THE DevelopingAgent SHALL persist generated HTML, CSS, and JavaScript via `tool_context.save_artifact`, and load them via `tool_context.load_artifact`, ensuring artifacts are versioned by the ArtifactService.
14. THE ADK_IDE_System SHALL provide a dedicated Preview Pane (WebView) separate from the embedded terminal interface (HTML Studio preview frame).
15. WHEN interactive web files are generated, THE Web IDE SHALL render and execute the artifact contents directly within the Preview Pane, supporting interactive user input (keyboard/mouse) in the sandboxed frame.
16. THE Preview Pane environment SHALL sandbox the rendered HTML/CSS/JavaScript to uphold IDE security guarantees and prevent access to host context.

**Implementation References (2025-11-17)**:
- Widget: `theia-fresh/packages/adk-ide/src/browser/adk-html-editor-widget.tsx`
- Styles & layout: `theia-fresh/packages/adk-ide/src/browser/adk-styles.css`
- View registration/commands: `theia-fresh/packages/adk-ide/src/browser/adk-frontend-contribution.ts`
- Delivery plan & milestones: `docs/development/html-editor-implementation-plan.md`, `docs/development/MILESTONES.md#html_editor_foundation`

### Requirement 18

**User Story:** As a platform engineer, I want governed deployment and configuration pipelines so that the ADK IDE scales securely across managed cloud environments.

#### Acceptance Criteria

1. THE ADK_IDE_System SHALL provide Cloud Run and Vertex AI Agent Engine deployment profiles that automatically scale CPU/memory allocations and instance counts based on active developer sessions and agent workload complexity.
2. WHEN deployed on Vertex AI Agent Engine, THE ADK_IDE_System SHALL prioritize Vertex-managed tracing, logging, and monitoring services while continuing to emit OpenInference telemetry for the Observability Dashboard.
3. THE ADK_IDE_System SHALL authenticate via Application Default Credentials using a dedicated service account with IAM roles that cover Vertex AI invocation, ArtifactService storage access, Secret Manager secrets, and Artifact Registry operations.
4. THE ADK_IDE_System SHALL build Docker images using multi-stage Dockerfiles that strip development dependencies and minimize the final runtime attack surface.
5. THE container build workflow SHALL preserve deterministic layer caching for dependencies resolved by the Dependency Manager Agent to accelerate redeployments.
6. THE CI/CD pipeline SHALL run a vulnerability scan (via the Security Scanning Agent or equivalent tooling) against the final Docker image and block promotion on unresolved findings.
7. NO deployment or merge to protected branches SHALL proceed unless `adk eval` passes organization-defined thresholds against the required Evalsets.
8. ALL infrastructure resources—including Cloud Run services, SessionService databases, ArtifactService buckets, and observability backends—SHALL be defined and versioned through Infrastructure as Code tooling such as Terraform or Pulumi.
9. THE deployment workflow SHALL leverage Cloud Run or Agent Engine traffic splitting and rolling updates to guarantee zero-downtime releases of the IDE backend.
10. THE ADK_IDE_System SHALL externalize model selection (e.g., `gemini-2.5-flash-live-001` versus LiteLlm providers) via environment configuration or Secret Manager so each environment can override LlmAgent settings without code changes.
11. THE SessionService SHALL operate as a highly available, geo-redundant managed service tier to guarantee session consistency when the ADK_IDE_System scales horizontally.

## Consolidated Requirements for the ADK-Powered Integrated Development Environment (ADK-IDE)

### 1. Core Architecture, Protocols, and Authentication

This section defines the foundational multi-agent architecture, required communication standards, and secure execution environment.

| Consolidated Requirement | Formal Description | Simplification / Architectural Role |
| --- | --- | --- |
| **C1. Multi-Agent System (MAS) Architecture** | The system SHALL implement a Multi-Agent System (MAS) using specialized agents that collaborate through a layered stack composed of ADK (agent framework), A2A (inter-agent communication), and MCP (external grounding). | The IDE embraces a "team of specialists" coordinator pattern, improving modularity and maintainability over monolithic agents. |
| **C1.1. Interoperability Standard (A2A)** | The system SHALL utilize the Agent-to-Agent (A2A) Protocol as the horizontal interoperability spine so that specialized microservice agents can securely delegate work regardless of their framework or deployment boundary. | A2A acts as the universal language—“HTTP for AI agents”—for consistent, secure delegation. |
| **C1.2. External Grounding (MCP)** | The system SHALL employ the Model Context Protocol (MCP) as the vertical grounding layer to standardize access to external tools, enterprise data, and structured prompts. | MCP normalizes how agents discover resources and invoke tools, eliminating bespoke API wiring. |
| **C2. Authentication & Security** | The system SHALL use GitHub Fine-Grained Personal Access Tokens (FGPAT) for Git operations, scoped to the minimum required permissions (e.g., Contents Read/Write, Metadata Read) and stored as encrypted secrets. | Git workflows lean on secure, narrow-scope tokens managed through secret storage. |
| **C2.1. Agent Identity** | The system SHALL treat agents as first-class identities with unique roles, privileges, and policies aligned to enterprise governance requirements. | Agents behave like semi-autonomous teammates with explicit access controls. |
| **C2.2. Talk & View Latency Budgets** | The Talk & View pipeline SHALL enforce a latency budget model that keeps the Mouth-to-Ear turn gap below 499 ms at P99. Violations SHALL consume a 0.1% monthly error budget and emit guardrail events (warning, critical, exhausted) that can freeze feature deploys until reliability recovers. | Preserves natural conversational flow as multimodal features launch, using SLOs as a governor. |

### 2. Spec-Driven Development (SDD) and Workflow Orchestration

This section formalizes the core development methodology, mandates executable specifications, and structures workflow control flow.

| Consolidated Requirement | Formal Description | Simplification / Architectural Role |
| --- | --- | --- |
| **C3. Executable Specification (SDD)** | The initial high-level user prompt SHALL be transformed by the Spec Planner Agent into a formal, structured, executable Specification artifact that governs Planning, Task Decomposition, and Implementation. | Specifications become machine-readable contracts that eliminate ambiguity and steer every downstream action. |
| **C3.1. SDD Workflow Stages** | The system SHALL enforce the Specify → Plan → Tasks lifecycle so architecture, design, and execution artifacts remain synchronized. | The workflow injects rigor: capture intent, architect deliberately, then execute as modular, testable units. |
| **C3.2. Spec Tooling** | The system SHALL integrate Spec-Driven CLI tooling (e.g., Spec Kit, OpenSpec) to automate Specification, Plan, and Task artifact generation. | CLI automation keeps specs up-to-date without manual transcription. |
| **C4. Advanced Workflow Orchestration** | The system SHALL use ADK Workflow Agents (SequentialAgent, ParallelAgent, LoopAgent) to coordinate deterministic and adaptive task flows. | Workflow agents provide the scaffolding for complex development logic. |
| **C4.1. Iterative Refinement (Self-Iteration)** | The system SHALL implement the Iterative Refinement Pattern via LoopAgent, continuing Plan → Execute → Critique → Retry cycles until the Quality Assurance Agent confirms every specification acceptance criterion. | The agents self-correct against the blueprint, ensuring autonomous delivery meets spec. |
| **C4.2. Parallel Execution (Self-Branching)** | The system SHALL leverage ParallelAgent primitives and A2A delegation so independent tasks (e.g., UI design vs. database modeling) run concurrently. | Parallelism maximizes throughput by letting specialists work simultaneously. |

### 3. Multi-Model Context and External Integration

This section addresses requirements for using diverse models, efficient context management, and integrating external data sources.

| Consolidated Requirement | Formal Description | Simplification / Architectural Role |
| --- | --- | --- |
| **C5. Multi-Branch Prompting & Model Diversity** | The system SHALL allow a single prompt or task to be processed concurrently by multiple specialized agents, each configured with the optimal LLM (e.g., via LiteLlm wrappers) for its role. | Different models (Haiku vs. Opus) can run in parallel, enabling specialization and comparative evaluation. |
| **C5.1. Context Efficiency (MCP Code Execution)** | The system SHALL implement the MCP Code Execution pattern so agents write code to call MCP servers/tools instead of embedding verbose tool definitions directly in prompts. | Tool access remains dynamic without bloating the context window, reducing cost and latency. |
| **C6. Automated Web Research and Grounding** | The system SHALL integrate a Research Assistant agent (or equivalent MCP tool) capable of automated web data collection for grounding architectural and implementation decisions. | Agents can pull in current, real-world data when drafting specs or code. |
| **C6.1. Repository Context Management** | The system SHALL provide tooling (e.g., onefilellm, RepoMix, custom MCP servers) to compile repository content into structured, compressed context packages suitable for LLM ingestion. | Instead of pasting entire repos, agents ingest concise, relevant context bundles. |
| **C6.2. Knowledge Persistence** | The system SHALL implement Intrinsic Memory Agents or similar mechanisms that persist structured long-term state via MCP Resources and RAG retrieval. | Critical decisions and lessons live outside the current chat, preserving continuity across sessions. |

### 4. Continuous Automation and Deployment

This section covers the continuous integration, delivery, and observability requirements.

| Consolidated Requirement | Formal Description | Simplification / Architectural Role |
| --- | --- | --- |
| **C7. CI/CD Pipeline Automation** | The system SHALL leverage CI/CD pipelines (e.g., GitHub Actions) to automate builds, tests, security checks, and deployments triggered by repository events. | Quality gates run automatically—no manual babysitting. |
| **C7.1. Workflow Triggering** | Pipelines SHALL trigger on standard GitHub events (push, pull_request, schedule) and may also be invoked explicitly by agents. | Automation is tightly coupled with the repo lifecycle and agent instructions. |
| **C8. Observability and Tracing** | The system SHALL implement OpenTelemetry-compliant tracing across ADK, A2A, and MCP layers to provide end-to-end visibility. | Engineers can audit multi-agent decisions and tool usage in one trace. |
| **C8.1. Evaluation** | The system SHALL support programmatic evaluation using LLM-as-a-Judge frameworks to score outputs against predefined criteria for continuous prompt refinement. | Automated evals keep the agents honest and fuel self-optimization. |
| **C8.2. Prompt Management** | The system SHALL maintain prompts via a version-controlled utility (e.g., VersionedPrompt) that tracks history, approvals, and rollbacks based on evaluation outcomes. | Prompts become auditable artifacts managed like code. |
| **C8.3. Multi-Agent Performance Telemetry** | The Observability Dashboard SHALL expose agent-level latency/throughput leaderboards plus KV-cache efficiency metrics so bottlenecks and cache regressions are obvious during active sessions. Metrics SHALL include attributes such as `agent.role`, `workflow.step`, and cache hit ratios sourced from the LLM runtime. | Operators get a real-time “top offenders” view that shortens RCA loops and reveals where to scale. |
| **C8.3.1. OTel Collector Aggregation** | High-cardinality telemetry (e.g., `agent.id`) SHALL flow through an OpenTelemetry Collector that re-aggregates to lower-cardinality series before persisting to Prometheus, while simultaneously streaming the raw feed to a short-lived store for live leaderboards. | Keeps persistent TSDBs healthy while still enabling per-agent drill-down during incidents. |
| **C8.3.2. Leaderboard Implementation** | A lightweight in-memory data structure (e.g., Redis Sorted Sets) SHALL power the leaderboards, ranking agents by P90/P99 latency and throughput using the RED method. The dashboard SHALL surface both “Top 10 slowest” and relative comparisons, plus auto-flag outliers. | Delivers sub-second ranking queries without building new infrastructure. |
| **C8.3.3. KV-Cache Telemetry** | The system SHALL ingest KV-cache metrics (e.g., `prefix_cache_hits`, `kv_cache_usage_perc`, routing score histograms) to validate cache-aware routing layers and highlight cache locality failures (low hit rate + high TTFT). | Protects GPU budgets by catching cache inefficiencies before they explode costs. |
| **C9. Scalable Deployment** | The system SHALL support scalable deployment topologies such as Google Cloud Run or Vertex AI Agent Engine, treating specialized agents as independently deployable microservices. | Each agent scales on demand, preserving availability and isolation. |

### 5. Context Window Management and Optimization

This section defines the responsibilities and operational mandates for the specialized Context Window Management Agent (CWM Agent), focusing on maximizing context utility and managing long-term state across the multi-agent system.

| Consolidated Requirement | Formal Description | Simplification / Architectural Role |
| --- | --- | --- |
| **C10. Context Window Management Agent (CWM Agent)** | The system SHALL deploy a specialized CWM Agent tasked with monitoring, managing, and optimizing the Effective Context Length (ECL) for all LLMs utilized by the multi-agent system. The CWM Agent SHALL ensure that token consumption remains below calculated cost thresholds while preserving task-critical coherence and preventing Context Rot. | Dedicated traffic controller for LLM tokens; ensures that agents use the right amount of focused context to maximize accuracy while minimizing cost. |
| **C10.1. Dynamic Context Compaction** | The CWM Agent SHALL implement Generative Compression techniques (e.g., Acon framework or Compaction) to summarize and condense large histories, environment observations, and sequential tool outputs. Compaction SHALL be performed proactively at logical breakpoints rather than reactively through simple truncation. | Reduces the physical token count of conversation history by 26–54% to maintain efficiency, especially in long-horizon tasks, without sacrificing performance. |
| **C10.1.1. Tool Result Filtering** | The compression mechanism SHALL prioritize clearing tool calls and raw intermediate tool results from the context history once they are no longer immediately necessary, as these outputs are a source of superfluous content and token bloat. | Discards large API payloads and unneeded command outputs, saving thousands of tokens per step. |
| **C10.2. Persistent Long-Term Memory (IMA)** | The system SHALL integrate the Intrinsic Memory Agent (IMA) pattern, requiring specialized agents to maintain their own structured memory templates and update them intrinsically based on their outputs. Long-term state SHALL be persistently stored outside the context window using external memory augmentation (e.g., Vector Stores or a file-based system) managed by MCP. | Enables the agent to "remember" past sessions, architectures, and failure logs across multi-day operations, overcoming the hard context window limits. |
| **C10.3. Relevance-Based Injection** | The CWM Agent SHALL act as the Memory Manager, synthesizing sub-agent memory updates and using Retrieval-Augmented Generation (RAG) to dynamically fetch and inject only the highly relevant memory segments (e.g., specific failure logs, architectural decisions) for the current task iteration. | Ensures the LLM receives the right information at the right time, minimizing the effect of irrelevant data (Context Rot). |
| **C10.4. Token Efficiency via Code Execution** | The system SHALL mandate the MCP Code Execution pattern for tool access. Agents SHALL write code to call MCP servers, thereby preventing the verbose tool definitions and large intermediate tool results from overloading the context window. | Drastically reduces token consumption associated with complex tool use, enabling efficient access to potentially thousands of enterprise tools. |

#### Best Practices and Principles for Context Window Management

1. **Prioritize the Effective Context Length (ECL):** Focus on maximizing model performance within the proven Effective Context Length of the specific LLM being used (e.g., 32K or 128K tokens), rather than relying solely on the theoretical maximum context window. Performance degrades significantly as context length increases beyond the ECL due to issues like Context Rot.
2. **Enforce Context Isolation:** Leverage A2A delegation to ensure that each specialized sub-agent (e.g., front-end vs. back-end agents) operates within a scoped context window, receiving only the configuration and dependencies relevant to its role. This prevents Context Pollution, where irrelevant details dilute the agent's focus and reasoning.
3. **Maintain KV Cache Hit Rate:** For maximum throughput and reduced cost, architectural changes to the system prompt or tool definitions should be avoided mid-iteration. Even a single-token difference in the prompt prefix can invalidate the Key-Value (KV) cache, increasing latency and cost substantially, especially in long loops.
4. **Adopt Proactive Context Curation:** Agents should utilize structured note-taking (writing to a persistent memory store) and self-directed compression to proactively manage their working memory, compressing completed task phases and intermediate trial-and-error steps as they occur, instead of waiting to hit a token limit (reactive truncation).
5. **Graceful Degradation and Restorability:** Implement graceful degradation strategies, such as intelligent truncation that preserves the most important instructions or files, or automatically switching to summarization when context limits are reached. All compression should be restorable; for example, omitting document content from the context window but retaining its file path or URL for later retrieval if needed.
6. **Mitigate Quadratic Complexity:** Recognize that the computational cost of self-attention scales quadratically (O(N^2)) with the context length N. Therefore, all compression and selective injection efforts are paramount for cost and latency control, regardless of the model’s stated context size. Architectures should leverage low-level optimizations like PagedAttention (which minimizes KV cache memory fragmentation) where possible in the serving layer.

### 6. Automated User Testing

This section captures the lightweight automated user-testing strategy, balancing coverage with low implementation overhead.

| Consolidated Requirement | Formal Description | Simplification / Architectural Role |
| --- | --- | --- |
| **C11. Playwright User Journeys** | The system SHALL maintain a concise Playwright smoke suite that automates the top IDE workflows (open workspace, run agents, preview artifacts). The suite SHALL run inside CI (e.g., GitHub Actions) on every pull request and complete in under two minutes by reusing Playwright CodeGen scaffolds. | Fast, low-flake browser automation verifies critical UX flows without heavy scripting effort. |
| **C11.1. Automatic Evaluation Logging** | Automated runs SHALL capture DOM interaction logs, console output, and optional screen recordings so failures can be diagnosed without manual reproduction. Logs SHALL be stored alongside CI artifacts for 7 days. | Provides "automatic usability evaluation" telemetry with minimal setup. |
| **C11.2. Accessibility & Visual Smoke Checks** | The Playwright suite SHALL execute axe-core accessibility assertions and capture baseline screenshots (e.g., via `expect(page).toHaveScreenshot()`) for primary widgets (Policy Center, HTML Studio, Talk & View). Differences SHALL fail the pipeline until acknowledged. | Bundles lightweight accessibility and visual regression checks into the same fast suite. |
| **C11.3. Expanded Playwright Coverage Packs** | Optional Playwright projects (e.g., `html-studio-pack`, `memory-explorer-pack`) SHALL remain disabled by default but can be enabled via tags/PR labels to run deep UX regression checks without slowing the core smoke suite. | Keeps specialized automation modular—teams opt in only when needed. |
| **C11.3.1. Project & Fixture Isolation** | Specialized packs SHALL use dedicated Playwright project configs (viewport, retries, workers) and custom fixtures for setup/teardown so heavy tooling (VRT, Lighthouse, memory profiling) never bleeds into the fast suite. | Guarantees the core suite stays fast while packs get the tooling they need. |
| **C11.3.2. HTML Studio Pack Signals** | The HTML Studio pack SHALL combine visual regression (`toHaveScreenshot`), ARIA snapshot validation, and optional Lighthouse audits to detect layout shifts, semantic regressions, and budget overages on Studio workflows. | Surfaces visual + accessibility drift early for IDE authoring experiences. |
| **C11.3.3. Memory Explorer Pack Signals** | The Memory Explorer pack SHALL capture lightweight Core Web Vitals plus targeted heap snapshots/retained-object deltas to flag performance and memory regressions in the Memory Explorer UI. | Provides deeper UX telemetry only when teams request it, without permanent CI cost. |

### 7. AI-Powered HTML Studio Assist

This section captures the embedded AI repair workflow for the HTML Studio so developers can request safe, fast fixes directly from the editor.

| Consolidated Requirement | Formal Description | Simplification / Architectural Role |
| --- | --- | --- |
| **C12. AI-Powered HTML Studio Assist** | The HTML Studio SHALL expose a "Suggest Fix" action that reads Monaco diagnostics (`context.markers`) and invokes a Developing Agent via MCP (e.g., `CodeRepair.suggestFix`). Returned patches SHALL be encoded as Monaco `WorkspaceEdit` objects so fixes are applied surgically. | Brings AI repairs directly into the editor without copy/paste hops. |
| **C12.1. Monaco Integration Guarantees** | The implementation SHALL use `monaco.languages.registerCodeActionProvider` to surface AI suggestions, pass full diagnostic metadata (`IMarkerData[]`), and require the agent response to include precise ranges + replacement text. | Ensures the agent receives exact context and returns deterministic edits. |
| **C12.2. Latency Budget & Tiering** | The Suggest Fix flow SHALL meet P50 < 500 ms and P95 < 1 s for simple syntax issues (4 s max for complex fixes) by routing through an SLM tier first and escalating to a larger LLM only when needed. Responses SHALL minimize token usage and stick to JSON `WorkspaceEdit` payloads. | Keeps the quick-fix UX responsive while containing compute cost. |
| **C12.3. Security & Human-in-the-Loop** | Every AI-generated fix SHALL set `CodeAction.isAI = true`, display an inline diff, and require explicit user approval before applying. The client SHALL enforce trust prompts before connecting to MCP servers/tools used for patching. | Maintains human oversight and MCP safety even as AI edits the file. |

### Summary of Key Architectural Mandates

The ultimate simplification and formalization of these requirements rely on three core protocols and one rigorous development methodology:

1. **Framework and Orchestration (ADK):** Build on ADK with Workflow Agents (Loop, Parallel, Sequential) to orchestrate tasks deterministically while supporting localized error correction and self-iteration.
2. **Interoperability (A2A):** Use the A2A Protocol so specialized agent microservices can communicate securely and scale horizontally like independent delivery teams.
3. **Grounding and Tooling (MCP):** Rely on MCP—especially the Code Execution pattern—to dynamically load tools and knowledge without overloading the context window.
4. **Governance (SDD):** Treat the Specification as the non-negotiable control plane that governs all automated actions, ensuring the AI operates within defined architectural and quality constraints.