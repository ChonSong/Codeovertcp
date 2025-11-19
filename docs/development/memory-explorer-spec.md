<The following is not verified and should be used at your own discretion>

# Memory Explorer Spec (Req 11)

*Date:* 2025‑11‑17  
*Owner:* ADK Knowledge/Memory Team  
*Scope:* Requirement 11 – long-term memory management, VertexAiRagMemoryService integration, user-specific state recall.

## Objectives
1. Provide a UI for browsing, searching, and pinning MemoryService artifacts (documents, code snippets, knowledge entries).
2. Enable developers to inspect what the MAS remembers about their projects and optionally purge or pin memories.
3. Surface semantic search results (via `tool_context.search_memory`, `load_memory`, VertexAiRagMemoryService) inside the IDE.

## User Experience Overview

### Entry Points
- View menu: “ADK Memory Explorer”.
- Command palette: `ADK: Open Memory Explorer`.
- Quick link from Talk & View / Observability dashboards when a memory is referenced.

### Layout
```
┌─────────────────────────┬──────────────────────────────────┐
│ Workspace / Memory Tree │  Memory Detail & Preview         │
│ - Hierarchy: Workspace, │  - Metadata (source, tags)       │
│   Agent, Type (doc/code)│  - Summary, embeddings preview   │
│ - Filters (agent/tag)   │  - Actions: Pin, Delete, Export  │
│                         │  - Related memories (semantic)   │
├─────────────────────────┴──────────────────────────────────┤
│ Search & Activity Feed (bottom)                            │
│ - Semantic search input (RAG)                              │
│ - Recent memory writes/reads                               │
│ - Quick actions (load, attach to session, share)           │
└────────────────────────────────────────────────────────────┘
```

### Key Interactions
- Browse tree: `Workspace -> Agent -> Memory Type -> Entry`.
- Search: run semantic queries (calls `tool_context.search_memory`) with filters (agent, tags, date).
- Pin to session: adds memory reference into `session.state`.
- Delete (if allowed) with confirmation + optional reason.
- Export memory content (Markdown/JSON) for offline review.

## Data Model & API Requirements

### Memory Entry Schema
From `services/memory.py` / `VertexAiRagMemoryService`:
```json
{
  "id": "mem_123",
  "title": "Payment flow design",
  "type": "document|code|conversation|artifact",
  "agentId": "DevelopingAgent",
  "workspaceId": "ws_abc",
  "tags": ["architecture", "payments"],
  "createdAt": "2025-11-15T12:00:00Z",
  "updatedAt": "2025-11-17T08:00:00Z",
  "summary": "High-level payment retry logic...",
  "contentSnippet": "...",
  "source": {
    "artifactId": "art_567",
    "path": "docs/payments.md"
  }
}
```

### REST Endpoints
- `GET /api/memory/workspaces` → list workspaces + agent namespaces with counts.
- `GET /api/memory/entries?workspaceId=&agentId=&type=&tag=&limit=100`.
- `GET /api/memory/entries/:id` → full detail.
- `POST /api/memory/search` → semantic search query (body: `{query, filters}`) returns ranked list.
- `POST /api/memory/pin` → attach memory to session (`{sessionId, memoryId}`).
- `DELETE /api/memory/entries/:id` → remove entry (RBAC check).

### Backend Status (2025-11-18)
- **Implemented** in `main.py` using `MemoryRepository` + `MemoryService` hybrid.
- `MemoryRepository` (`src/adk_ide/services/memory_repository.py`) seeds representative sample data and exposes helpers for tree nodes, search scoring, pins, and RBAC-aware deletion.
- `/api/memory/workspaces` and `/api/memory/entries` return flattened tree node arrays consumed by `AdkMemoryStore`.
- `/api/memory/search` blends repository scoring with live `MemoryService.search` results (if available) and deduplicates by memory ID.
- `/api/memory/pin` persists session pins in-memory; `/api/memory/pins/{sessionId}` exposes them back to the Talk & View / Observability panels.
- Deletion honors the `ADK_MEMORY_ENFORCE_RBAC` env flag, allowing frictionless dev testing while paving the way for production RBAC headers.

### Streaming (Optional v2)
- For real-time updates, subscribe to `memory.events` WebSocket (create/delete/pin) to update UI without refresh.

## Frontend Implementation

### Widget: `AdkMemoryExplorerWidget`
- React-based widget with:
  - `MemoryStore` to manage tree data, search results, and detail state.
  - Debounced search input calling `/api/memory/search`.
  - Tree view component (reuse Theia TreeWidget or custom React tree) with lazy loading.
  - Detail pane with Markdown/code preview (Monaco read-only or Markdown renderer).
  - `data-test-id`s: `memory-explorer-panel`, `memory-tree-item`, `memory-detail`, `memory-search-input`, `memory-pin-button`.

### Actions & RBAC
- Only `memory:admin` role can delete entries.
- All authenticated users can search/read; pinning requires `session:write`.
- Display role-based hints (“Contact admin to purge this memory”).

### Integration Hooks
- When a memory is pinned, emit an event to update Talk & View / Observability panels.
- Provide context menu action “Open in Memory Explorer” wherever a memory ID appears (e.g., from Observability state diff).

## Testing & Telemetry
- Mock API responses for Cypress/Playwright tests (simulate tree + search results).
- Tests should cover: tree navigation, search, pin action, RBAC messaging.
- Emit telemetry spans (`memory.search`, `memory.pin`, `memory.view`) for Observability Dashboard.

## Next Steps
1. Backend: finalize API contract + implement endpoints in `services/memory.py` and HTTP layer.
2. Frontend: build MemoryStore + widget, ensure virtualization for large datasets.
3. Connect to VertexAiRagMemoryService for semantic search (embedding queries).

