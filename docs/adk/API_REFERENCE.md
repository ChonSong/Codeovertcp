# ADK IDE API Reference

This document provides comprehensive reference for the ADK IDE APIs, including backend REST/WebSocket endpoints, ADK agent configurations, and Theia extension points.

## Backend API (FastAPI)

The backend exposes REST and WebSocket endpoints for agent interactions.

### Base URL
```
https://your-adk-ide-domain.com/api
```

### Authentication
All endpoints require JWT Bearer token (except health/metrics).

**Header**:
```
Authorization: Bearer <jwt_token>
```

### 1. Health & Monitoring

#### GET /health
**Description**: Service health check

**Response**:
```json
{
  "status": "healthy",
  "timestamp": "2025-11-13T10:00:00Z",
  "checks": {
    "adk_agent": {"status": "healthy"},
    "theia_frontend": {"status": "healthy"},
    "database": {"status": "healthy"},
    "storage": {"status": "healthy"}
  }
}
```

**Status Codes**:
- 200: Healthy
- 503: Degraded/Unhealthy

#### GET /metrics
**Description**: Prometheus metrics export

**Response**: Plain text Prometheus format

### 2. Chat & Agent Interactions

#### POST /chat
**Description**: Synchronous text-based agent conversation

**Request Body**:
```json
{
  "message": "Implement a sorting algorithm",
  "session_id": "optional-session-uuid",
  "agent_name": "optional-agent-name",
  "context": {
    "user_role": "developer",
    "project_language": "python"
  }
}
```

**Response**:
```json
{
  "response": "Here's a Python quicksort implementation...",
  "session_id": "generated-or-provided-uuid",
  "usage": {
    "total_tokens": 150,
    "model": "gemini-2.5-flash"
  },
  "artifacts": ["code_file.py"],
  "status": "success"
}
```

**Status Codes**:
- 200: Success
- 400: Invalid input
- 429: Rate limit exceeded
- 500: Internal error

#### POST /chat/stream
**Description**: Streaming text response

**Request Body**: Same as `/chat`

**Response**: Server-Sent Events (SSE)
```
data: {"delta": "Here's a ", "tokens_used": 5}

data: {"delta": "Python ", "tokens_used": 10}

data: {"complete": true, "final_response": "Full response", "usage": {...}}
```

### 3. Voice Interface

#### POST /voice
**Description**: Bidi-streaming voice conversation (WebSocket upgrade)

**WebSocket URL**: `wss://your-domain.com/api/voice`

**Initialization Message** (Client → Server):
```json
{
  "session_id": "uuid",
  "config": {
    "streaming_mode": "BIDI",
    "response_modalities": ["TEXT", "AUDIO"],
    "speech_config": {
      "voice": "en-US-Neural2-F",
      "language_code": "en-US"
    },
    "max_llm_calls": 50
  }
}
```

**Audio Input** (Client → Server): Binary audio chunks (PCM 16kHz)

**Text Fallback** (Client → Server):
```json
{
  "type": "text",
  "content": "Voice input transcribed to text"
}
```

**Server Responses**:
- **Text Events**:
  ```json
  {
    "type": "text_delta",
    "content": "partial response",
    "tokens_used": 10
  }
  ```
- **Audio Events**: Binary audio chunks (MP3/Opus)
- **Control Events**:
  ```json
  {
    "type": "interrupt",
    "reason": "user_interruption"
  }
  ```

**Termination**:
```json
{
  "type": "end_session",
  "reason": "timeout_or_complete",
  "final_usage": {...}
}
```

### 4. Workspace & Artifacts

#### POST /artifacts
**Description**: Upload and manage artifacts (files, code)

**Request Body** (Multipart):
- `file`: Binary file content
- `metadata`: JSON metadata
  ```json
  {
    "name": "main.py",
    "type": "code",
    "language": "python",
    "session_id": "uuid"
  }
  ```

**Response**:
```json
{
  "artifact_id": "uuid",
  "version": 1,
  "url": "https://storage.googleapis.com/bucket/artifacts/uuid",
  "metadata": {...},
  "status": "uploaded"
}
```

#### GET /artifacts/{artifact_id}
**Description**: Download artifact

**Response**: Binary file content with `Content-Type` header

#### DELETE /artifacts/{artifact_id}
**Description**: Delete artifact (requires ownership)

**Response**: 204 No Content

### 5. Sessions Management

#### GET /sessions
**Description**: List user sessions

**Query Params**:
- `limit`: Max results (default 50)
- `status`: active|closed (default all)

**Response**:
```json
{
  "sessions": [
    {
      "session_id": "uuid",
      "created_at": "2025-11-13T10:00:00Z",
      "last_activity": "2025-11-13T10:05:00Z",
      "status": "active",
      "agents_used": ["HIA", "DA"],
      "usage_summary": {"total_tokens": 500}
    }
  ],
  "total": 10,
  "next_page_token": "optional"
}
```

#### POST /sessions/{session_id}/resume
**Description**: Resume existing session

**Request Body**:
```json
{
  "message": "Continue from previous context"
}
```

**Response**: Same as `/chat`

#### DELETE /sessions/{session_id}
**Description**: Close and archive session

**Response**: 204 No Content

## ADK Agent APIs

### Agent Configuration Schema

Agents are configured using ADK primitives:

```python
from google.adk.agents import LlmAgent, LoopAgent
from google.adk.core import GenerateContentConfig
from google.adk.tools import FunctionTool

# Core LlmAgent
agent_config = {
    "name": "str",
    "model": "gemini-2.5-flash",  # or custom LiteLlm
    "instruction": "Detailed system prompt",
    "description": "For delegation routing",
    "tools": [tool_configs],
    "sub_agents": [sub_agent_configs],  # For hierarchy
    "output_key": "str",  # Session state key
    "generate_content_config": {
        "temperature": 0.7,
        "max_output_tokens": 2048,
        "top_p": 0.9,
        "top_k": 40
    },
    "callbacks": {
        "before_model": "function_path",
        "after_model": "function_path",
        "before_tool": "function_path",
        "after_tool": "function_path"
    }
}

# Example: Developing Agent
da_config = LlmAgent(
    name="DevelopingAgent",
    model="gemini-2.5-flash",
    instruction="Generate and modify code based on requirements.",
    tools=[
        FunctionTool(analyze_code_complexity),
        google_search
    ],
    generate_content_config=GenerateContentConfig(temperature=0.3)
)

# Workflow: Iterative Refinement
refinement_config = LoopAgent(
    name="CodeRefinementWorkflow",
    sub_agents=[da_config, reviewer_config],
    max_iterations=5,
    termination_condition="quality_threshold"
)
```

### RunRequest / RunResponse Schema

**RunRequest**:
```python
from google.adk.core import RunRequest, RunConfig

request = RunRequest(
    content="User message or task",
    session_id="uuid",  # Optional, generates new if absent
    config=RunConfig(
        streaming_mode="BIDI|SSE|NONE",
        response_modalities=["TEXT", "AUDIO"],
        max_llm_calls=100,
        save_input_blobs_as_artifacts=True
    ),
    user_context={"role": "developer", "preferences": {...}}
)
```

**RunResponse**:
```python
response = RunResponse(
    response="Agent output text",
    session_id="uuid",
    usage={
        "prompt_tokens": 100,
        "completion_tokens": 50,
        "total_tokens": 150
    },
    artifacts=[Artifact(id="uuid", type="code", url="...")],
    events=[Event(type="tool_call", tool="google_search", result={...})],
    status="success|error|pending",
    escalate=False  # For workflow termination
)
```

### SessionService API

```python
from google.adk.services import SessionService, VertexAiSessionService

# Interface methods
async def create_session(self, initial_state: dict = None) -> Session:
async def get_session(self, session_id: str) -> Session:
async def update_session_state(self, session_id: str, state: dict):
async def close_session(self, session_id: str):
async def list_sessions(self, user_id: str, limit: int = 50) -> List[SessionSummary]:

# Production implementation
session_service = VertexAiSessionService(
    project_id="your-project",
    location="us-central1",
    max_sessions=1000,
    session_timeout=3600
)
```

### ArtifactService API

```python
from google.adk.services import ArtifactService, GcsArtifactService

# Interface methods
async def create_artifact(self, data: bytes, metadata: dict, session_id: str = None) -> Artifact:
async def get_artifact(self, artifact_id: str) -> Artifact:
async def update_artifact(self, artifact_id: str, data: bytes = None, metadata: dict = None) -> Artifact:
async def delete_artifact(self, artifact_id: str):
async def list_artifacts(self, session_id: str = None, user_id: str = None) -> List[ArtifactSummary]:

# Production implementation
artifact_service = GcsArtifactService(
    project_id="your-project",
    bucket_name="adk-artifacts-bucket",
    versioning_enabled=True
)
```

### MemoryService API (RAG)

```python
from google.adk.services import MemoryService, VertexAiRagMemoryService

# Interface methods
async def store_memory(self, content: str, metadata: dict, user_id: str) -> MemoryEntry:
async def search_memory(self, query: str, user_id: str, limit: int = 5) -> List[MemoryEntry]:
async def delete_memory(self, memory_id: str, user_id: str):
async def update_memory(self, memory_id: str, content: str, metadata: dict):

# Production RAG
rag_service = VertexAiRagMemoryService(
    project_id="your-project",
    location="us-central1",
    corpus_id="adk-knowledge-base",
    embedding_model="text-embedding-004"
)

# Usage in agent tool
async def load_relevant_memory(query: str, context: ToolContext) -> dict:
    results = await context.search_memory(query, limit=3)
    return {
        "status": "success",
        "memories": [r.content for r in results],
        "relevance_scores": [r.score for r in results]
    }
```

## Theia Extension Points

### ADK IDE Plugin Architecture

Theia extensions integrate ADK agents into the IDE.

#### Core Extension Structure

```
packages/adk-ide/
├── src/
│   ├── browser/
│   │   ├── adk-frontend-contribution.ts  # Commands, menus
│   │   ├── adk-chat-widget.tsx           # Chat UI component
│   │   ├── adk-voice-handler.ts          # Voice integration
│   │   └── adk-service.ts                # API client
│   ├── common/
│   │   └── adk-protocol.ts               # Shared types
│   └── node/
│       └── adk-backend-contribution.ts   # Server-side logic
├── lib/  # Compiled output
├── package.json
└── tsconfig.json
```

#### package.json Extension Definition

```json
{
  "name": "@adk-ide/adk-extension",
  "version": "1.0.0",
  "theiaExtensions": [
    {
      "frontend": "lib/browser/adk-frontend-extension/frontend-extension",
      "backend": "lib/node/adk-backend-extension/backend-extension"
    }
  ],
  "dependencies": {
    "@theia/core": "latest",
    "@theia/monaco": "latest",
    "google-adk": "^0.1.0"
  },
  "devDependencies": {
    "@theia/ext-scripts": "latest"
  },
  "scripts": {
    "build": "theiaext build",
    "watch": "theiaext watch"
  }
}
```

#### Key Contribution Points

**Commands** (`CommandContribution`):
```typescript
import { CommandContribution, CommandRegistry } from '@theia/core';

export class AdkCommandContribution implements CommandContribution {
    registerCommands(commands: CommandRegistry): void {
        commands.registerCommand({ id: 'adk.open-chat' }, {
            label: 'ADK: Open AI Chat',
            category: 'ADK',
            execute: () => this.adkService.openChatPanel()
        });
        
        commands.registerCommand({ id: 'adk.explain-code' }, {
            label: 'ADK: Explain Selected Code',
            category: 'ADK',
            execute: () => this.explainSelection()
        });
    }
}
```

**Menus** (`MenuContribution`):
```typescript
import { MenuContribution, MenuModelRegistry } from '@theia/core';

export class AdkMenuContribution implements MenuContribution {
    registerMenus(menus: MenuModelRegistry): void {
        // Add to View menu
        menus.registerMenuAction(ViewMainMenu.VIEW, {
            commandId: 'adk.open-chat'
        });
        
        // Context menu for editor
        menus.registerMenuAction(EditorContextMenu.EDITOR_CONTENT, {
            commandId: 'adk.explain-code',
            order: 'after',
            label: 'Explain with ADK'
        });
    }
}
```

**Widgets** (React/Vue components):
```typescript
import { Widget } from '@theia/core/lib/browser';
import { ReactWidget } from '@theia/core/lib/browser/widgets/react-container';

export class AdkChatWidget extends ReactWidget {
    static readonly ID = 'adk-chat-widget';
    static readonly LABEL = 'ADK Chat';
    
    protected render(): React.ReactNode {
        return (
            <div className="adk-chat">
                <div className="messages">{this.renderMessages()}</div>
                <div className="input-area">
                    <input 
                        type="text" 
                        placeholder="Ask ADK..." 
                        onKeyPress={this.handleInput}
                    />
                    <button onClick={this.sendMessage}>Send</button>
                    <button onClick={this.toggleVoice}>🎤</button>
                </div>
            </div>
        );
    }
}
```

**Services** (Inversify injection):
```typescript
import { injectable, inject } from '@theia/core/shared/inversify';
import { MessageService } from '@theia/core';

@injectable()
export class AdkService {
    @inject(MessageService) protected readonly messageService!: MessageService;
    
    async chat(message: string): Promise<string> {
        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message })
            });
            const data = await response.json();
            return data.response;
        } catch (error) {
            this.messageService.info('ADK chat failed: ' + error);
            return '';
        }
    }
    
    async voiceStream(audioBlob: Blob): Promise<void> {
        // WebSocket implementation for voice
        const ws = new WebSocket('wss://your-domain/api/voice');
        ws.binaryType = 'arraybuffer';
        
        // Send audio and handle streaming response
    }
}
```

#### Backend Contributions (Node.js)

```typescript
import { BackendApplicationContribution } from '@theia/core/lib/node';
import { injectable } from '@theia/core/shared/inversify';

@injectable()
export class AdkBackendContribution implements BackendApplicationContribution {
    async initialize(): Promise<void> {
        // Set up ADK runner on backend
        this.adkRunner = new AdkRunner(agentConfig);
        
        // Handle file system operations securely
        this.fileSystemProxy = new SecureFileProxy();
    }
    
    async configure(app: BackendApplication): Promise<void> {
        // Add custom routes if needed
        app.use('/adk-internal', this.adkRouter);
    }
}
```

### Integration Points

**Editor Integration**:
- **Hover Providers**: AI explanations on hover
- **Completion Providers**: Agent-suggested code completions
- **Decorations**: Highlight AI-detected issues
- **Folding Ranges**: Smart section folding from agents

**Terminal Integration**:
- **Command Detection**: Route terminal commands to agents
- **Output Analysis**: AI interpretation of command results
- **Auto-completion**: Agent-predicted next commands

**Workspace Integration**:
- **File Creation**: Agent-generated files with templates
- **Search Enhancement**: Semantic search via RAG memory
- **Task Management**: Integrate with ADK workflows

## Error Handling & Status Codes

### Common Errors

**400 Bad Request**:
```json
{
  "error": "Invalid input",
  "details": "Message cannot be empty",
  "code": "INVALID_MESSAGE"
}
```

**401 Unauthorized**:
```json
{
  "error": "Authentication failed",
  "details": "Invalid or expired token"
}
```

**429 Rate Limit**:
```json
{
  "error": "Rate limit exceeded",
  "details": "10 requests per minute",
  "retry_after": 60
}
```

**500 Internal Server Error**:
```json
{
  "error": "Agent execution failed",
  "details": "LLM timeout",
  "request_id": "trace-uuid"
}
```

### Retry Logic

Clients should implement exponential backoff:

```javascript
async function retryRequest(fn, maxRetries = 3) {
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await fn();
        } catch (error) {
            if (error.status === 429 || error.status >= 500) {
                const delay = Math.pow(2, i) * 1000;
                await new Promise(resolve => setTimeout(resolve, delay));
            } else {
                throw error;
            }
        }
    }
    throw new Error('Max retries exceeded');
}
```

## SDK Usage Examples

### Python SDK (Backend)

```python
from adk_ide.sdk import AdkIdeClient

client = AdkIdeClient(
    base_url="https://your-domain.com/api",
    api_key="your-jwt-token"
)

# Simple chat
response = client.chat("Hello ADK!")
print(response['response'])

# Streaming
async for chunk in client.chat_stream("Long query..."):
    print(chunk['delta'], end='')

# Voice (requires audio handling)
# Implementation with WebSocket or gRPC
```

### TypeScript SDK (Frontend)

```typescript
import { AdkIdeClient } from '@adk-ide/sdk';

const client = new AdkIdeClient({
    baseUrl: 'https://your-domain.com/api',
    token: 'your-jwt-token'
});

// Chat command
const response = await client.chat({
    message: 'Generate React component',
    context: { language: 'typescript' }
});

console.log(response.response);

// Streaming in Theia widget
this.streamSubscription = client.chatStream('Explain this code')
    .subscribe({
        next: (chunk) => this.appendToChat(chunk.delta),
        complete: () => this.markComplete()
    });
```

## Versioning & Changelog

### API Versioning
- Current: v1 (stable)
- Future versions via URL prefix: `/api/v2/`
- Backward compatibility maintained for 6 months

### Deprecation Policy
- 30 days notice for breaking changes
- Migration guides provided
- Graceful fallback for deprecated features

For full changelog, see [CHANGELOG.md](CHANGELOG.md).

This API reference covers the core interfaces for building and extending the ADK IDE. For implementation details, refer to the source code in `src/adk_ide/` and `theia-fresh/packages/adk-ide/`.
