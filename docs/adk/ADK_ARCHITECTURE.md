# ADK IDE Architecture Documentation

## Overview

The ADK IDE is a sophisticated AI-powered Integrated Development Environment built on Google's Agent Development Kit (ADK). It combines a multi-agent backend architecture with Eclipse Theia frontend to provide an intelligent, voice-first coding experience.

## High-Level Architecture

```
┌─────────────────────────────┐    ┌─────────────────────────────┐
│        Theia Frontend       │    │     Web Browser / Client    │
│  (Eclipse Theia IDE)        │    │  (Voice/Audio Interface)    │
│                             │    │                             │
│  ┌────────────────────────┐ │    │  ┌────────────────────────┐ │
│  │ Monaco Editor          │ │    │  │ Speech-to-Text (STT)    │ │
│  │ AI Code Completions    │ │    │  │ Text-to-Speech (TTS)    │ │
│  │ Navigation & Folding   │ │    │  │ Bidi-Streaming          │ │
│  └────────────────────────┘ │    │  └────────────────────────┘ │
└──────────────┬──────────────┘    └──────────────┬──────────────┘
               │                                    │
               │ WebSocket / HTTP                  │ Audio Stream
               ▼                                    ▼
┌─────────────────────────────┐    ┌─────────────────────────────┐
│     ADK Backend API         │    │    ADK Runner (Live Mode)   │
│    (FastAPI + WebSocket)    │    │                             │
│                             │    │  ┌────────────────────────┐ │
│  ┌────────────────────────┐ │    │  │ LiveRequestQueue       │ │
│  │ /chat (REST)           │ │    │  │ Event Streaming        │ │
│  │ /voice (Bidi-Stream)   │ │    │  └────────────────────────┘ │
│  │ /health, /metrics      │ │    │                             │
│  └────────────────────────┘ │    │  ┌────────────────────────┐ │
└──────────────┬──────────────┘    │  │ RunConfig              │ │
               │                    │  │ (BIDI, TEXT/AUDIO)     │ │
               │                    │  └────────────────────────┘ │
               ▼                    └─────────────────────────────┘
┌─────────────────────────────┐
│   Multi-Agent System        │
│     (Google ADK)            │
│                             │
│  ┌────────────────────────┐ │
│  │ Human Interaction Agent│ │
│  │     (HIA - Coordinator) │ │
│  │  ┌──────────────────┐  │ │
│  │  │ LoopAgent        │  │ │
│  │  │ (Iterative Ref.) │  │ │
│  │  └──────────────────┘  │ │
│  └─────────────┬──────────┘ │
│                │             │
│  ┌─────────────▼──────────┐ │
│  │ Developing Agent (DA)  │ │
│  │ Code Generation/Modif.│ │
│  └────────────────────────┘ │
│                             │
│  ┌────────────────────────┐ │
│  │ Code Execution Agent   │ │
│  │     (CEA - Sandbox)    │ │
│  │ BuiltInCodeExecutor    │ │
│  └────────────────────────┘ │
└─────────────────────────────┘
                                 │
┌─────────────────────────────┐   ▼
│     Services Layer          │  ┌─────────────────────────────┐
│                             │  │     Observability          │
│  ┌────────────────────────┐ │  │                             │
│  │ SessionService         │ │  │ OpenTelemetry Tracing     │
│  │ (VertexAI/InMemory)    │ │  │ Prometheus Metrics        │
│  └────────────────────────┘ │  │ Evaluation & Logging      │
│                             │  └─────────────────────────────┘
│  ┌────────────────────────┐ │
│  │ ArtifactService        │ │
│  │ (GCS/InMemory)         │ │
│  └────────────────────────┘ │
│                             │
│  ┌────────────────────────┐ │
│  │ MemoryService          │ │
│  │ (VertexAI RAG)         │ │
│  └────────────────────────┘ │
└─────────────────────────────┘
                                 │
┌─────────────────────────────┐   ▼
│      Security Layer         │  ┌─────────────────────────────┐
│                             │  │     Tools & Integrations   │
│  ┌────────────────────────┐ │  │                             │
│  │ Callbacks (Guardrails) │ │  │ Google Search Tool         │
│  │ before/after_model     │ │  │ File Operations Tool       │
│  │ before/after_tool      │ │  │ Custom Function Tools      │
│  └────────────────────────┘ │  │ OpenAPI Tools              │
└─────────────────────────────┘  │  │ Code Executor Tools       │
                                 │  └─────────────────────────────┘
                                 │
┌─────────────────────────────┐   ▼
│   Infrastructure            │  ┌─────────────────────────────┐
│                             │  │     Storage & Persistence  │
│  ┌────────────────────────┐ │  │                             │
│  │ Google Cloud Platform  │ │  │ Google Cloud Storage (GCS) │
│  │ Vertex AI              │ │  │ Cloud SQL / Firestore      │
│  │ Cloud Run / GKE        │ │  │ Redis for Sessions/Cache   │
│  └────────────────────────┘ │  └─────────────────────────────┘
└─────────────────────────────┘
```

## Component Breakdown

### 1. Frontend Layer (Theia IDE)

**Eclipse Theia** provides the web-based IDE interface with:

- **Monaco Editor**: Syntax highlighting, IntelliSense, multi-language support
- **File Explorer**: Workspace navigation and management
- **Terminal Integration**: Built-in terminal with shell access
- **Extension System**: VS Code compatible plugins for ADK features

**ADK-Specific Extensions**:
- **AI Chat Panel**: Real-time interaction with HIA
- **Voice Interface**: Microphone integration for speech input
- **Smart Folding**: AI-powered code section detection and navigation
- **Performance Profiler**: Agent-driven code analysis and optimization

### 2. Communication Layer

**WebSocket & HTTP APIs** (FastAPI backend):

- **REST Endpoints**:
  - `POST /chat`: Text-based agent interactions
  - `POST /voice`: Bidi-streaming for voice conversations
  - `GET /health`: Service health checks
  - `GET /metrics`: Prometheus metrics export

- **WebSocket Endpoints**:
  - `/ws/chat`: Real-time text streaming
  - `/ws/voice`: Audio bidi-streaming with interruption support

**ADK Runner Integration**:
- **Live Mode**: `Runner.run_live()` for bidi-streaming
- **RunConfig**: Configures modalities (TEXT, AUDIO), streaming mode (BIDI, SSE)
- **LiveRequestQueue**: Buffers and sequences user inputs

### 3. Multi-Agent Core (Google ADK)

**Human Interaction Agent (HIA)**: Central coordinator using `LlmAgent`

- **Role**: Orchestrates task delegation, maintains conversation context
- **Configuration**:
  ```python
  hia = LlmAgent(
      name="HumanInteractionAgent",
      model="gemini-2.5-flash",
      instruction="""You are the central coordinator for ADK IDE development tasks.
      Delegate to specialized agents: DA for code, CEA for execution, etc.
      Use iterative refinement for complex tasks.""",
      sub_agents=[da, cea, reviewer],
      output_key="coordinator_response"
  )
  ```

**Developing Agent (DA)**: Specialized for code generation/modification

- **Role**: Generates, refactors, and reviews code using `LlmAgent` with code tools
- **Tools**: File operations, code analysis, syntax validation
- **Integration**: Uses `LoopAgent` for iterative refinement with reviewer

**Code Execution Agent (CEA)**: Secure sandboxed execution

- **Role**: Executes code in isolated environment using `BuiltInCodeExecutor`
- **Configuration**:
  ```python
  code_executor = BuiltInCodeExecutor(
      stateful=True,
      error_retry_attempts=2,
      resource_limits={'cpu': '2', 'memory': '4GB', 'timeout': '30s'}
  )
  
  cea = LlmAgent(
      name="CodeExecutionAgent",
      model="gemini-2.5-flash",
      instruction="Execute code safely and report results/errors.",
      code_executor=code_executor
  )
  ```

**Workflow Orchestration**:

- **LoopAgent**: Iterative refinement (DA → Reviewer → DA until convergence)
  ```python
  loop_agent = LoopAgent(
      sub_agents=[code_writer, code_reviewer],
      max_iterations=5,
      termination_condition=lambda state: state.get('escalate', False)
  )
  ```

- **SequentialAgent**: Pipeline execution (e.g., plan → code → test → deploy)
- **ParallelAgent**: Concurrent tasks (e.g., multiple code validations)

### 4. Services Layer

**SessionService**: Manages conversation state

- **Implementations**:
  - `InMemorySessionService`: Development/testing
  - `VertexAiSessionService`: Production with persistence
- **Features**: Session lifecycle, state management, timeout handling

**ArtifactService**: Handles binary data (files, images, audio)

- **Implementations**:
  - `InMemoryArtifactService`: Temporary storage
  - `GcsArtifactService`: Persistent Google Cloud Storage
- **Use Cases**: Code files, generated reports, voice recordings

**MemoryService**: Long-term knowledge and RAG

- **VertexAiRagMemoryService**: Semantic search and retrieval
- **Integration**: Agents query memory via `load_memory` tool

### 5. Security Layer

**Callbacks for Guardrails**:

- **before_model_callback**: Input validation, PII detection
  ```python
  async def input_guardrail(content: str, context: dict) -> Optional[LlmResponse]:
      if "sensitive_data" in content:
          return LlmResponse(content="Input blocked for security reasons.")
      return None  # Proceed to model
  ```

- **before_tool_callback**: Tool access control, parameter validation
- **after_model_callback**: Output sanitization, formatting
- **after_tool_callback**: Result logging, anomaly detection

**RBAC Integration**: Role-based access via session state

**Audit Logging**: All agent actions traced with timestamps and user context

### 6. Tools & Integrations

**Built-in ADK Tools**:

- **google_search**: Real-time web grounding
- **file_operations**: Secure read/write/list (sandboxed)
- **code_executor**: Sandboxed code execution

**Custom Tools for IDE**:

- **code_map**: Generate code structure overviews
- **section_detection**: AI-powered code folding
- **navigation_assistant**: Intelligent symbol search
- **performance_profiler**: Bottleneck identification

**External Integrations**:

- **OpenAPI Tools**: API documentation and testing
- **LangChain Tools**: Advanced chaining patterns
- **Git Integration**: Version control operations

### 7. Observability Layer

**Tracing & Metrics**:

- **OpenTelemetry**: Distributed tracing for agent workflows
- **Prometheus**: Metrics for LLM calls, session duration, error rates
- **Logging**: Structured logs with correlation IDs

**Evaluation Framework**:

- **EvalSets**: Test datasets for agent performance
- **adk eval**: Command-line evaluation utility
- **Dev UI**: Web interface for debugging runs

### 8. Infrastructure Layer

**Deployment Targets**:

- **Development**: Local Docker Compose (backend + Theia)
- **Staging**: Cloud Run with limited scaling
- **Production**: GKE with auto-scaling, Vertex AI for agents

**Data Storage**:

- **GCS**: Artifacts and backups
- **Cloud SQL**: Session persistence
- **Redis**: Caching and real-time state
- **Vertex AI**: Model serving, RAG corpus

**Networking**:

- **Load Balancer**: Distribute traffic to Theia instances
- **Service Mesh**: Istio for traffic management (optional)
- **API Gateway**: Authentication and rate limiting

## Data Flow Examples

### 1. Voice-First Code Assistance

1. **User Input**: Speaks "Implement a Python function to calculate Fibonacci"
2. **STT**: Converts speech to text via ADK bidi-stream
3. **HIA**: Receives text, delegates to DA
4. **DA**: Generates code using LoopAgent (write → review → refine)
5. **CEA**: Tests code in sandbox, reports results
6. **TTS**: Synthesizes response "Here's the Fibonacci function..." with code
7. **Theia**: Inserts code into editor, highlights sections

### 2. Code Navigation & Folding

1. **User Action**: Opens large file in Theia
2. **Navigation Agent**: Analyzes code structure via section_detection tool
3. **Smart Folding**: Creates foldable sections (functions, classes)
4. **AI Suggestions**: Offers "Explain this module" → triggers HIA
5. **Response**: Inline documentation or refactoring suggestions

### 3. Collaborative Development Workflow

1. **Planning Phase**: SequentialAgent (plan → spec → architecture)
2. **Implementation**: ParallelAgent (multiple DAs for different components)
3. **Review**: LoopAgent (reviewer critiques, DA refines)
4. **Testing**: CEA executes unit/integration tests
5. **Deployment**: Workflow agent orchestrates CI/CD

## Security Model

### Threat Mitigation

- **Prompt Injection**: Input guardrails in callbacks
- **Code Injection**: Sandboxed execution with resource limits
- **Data Exfiltration**: Network isolation in code executor
- **Rate Limiting**: Prevent DDoS on API endpoints
- **Secrets Management**: Environment variables, no hard-coded keys

### Compliance Features

- **GDPR**: Session data deletion, consent management
- **SOC2**: Audit logs, access controls
- **HIPAA**: Optional encryption for sensitive codebases

## Performance Characteristics

### Latency Breakdown

- **Voice Round-Trip**: <2s (STT + Agent + TTS)
- **Code Generation**: 5-15s (depending on complexity)
- **Execution**: <1s (sandboxed)
- **Theia Rendering**: <100ms (Monaco updates)

### Scaling Patterns

- **Horizontal**: Add more agent instances via GKE
- **Vertical**: Upgrade machine types for heavy workloads
- **Caching**: Redis for repeated queries
- **Async Processing**: Queue long-running tasks

## Future Enhancements

1. **Multi-Modal Agents**: Vision integration for diagram/code screenshot analysis
2. **Federated Learning**: Privacy-preserving model fine-tuning
3. **Plugin Marketplace**: Community-contributed ADK tools
4. **Offline Mode**: Local agent execution with sync
5. **Enterprise Features**: On-prem deployment, advanced RBAC

This architecture provides a robust foundation for AI-powered development, combining the flexibility of ADK agents with the maturity of Theia IDE.
