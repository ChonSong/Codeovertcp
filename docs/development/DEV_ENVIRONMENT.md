---
owner: ADK Platform Engineering
status: Draft
last_updated: 2025-11-19
---

# ADK IDE Development Environment

## TL;DR
- Auto-approved commands unblock automation for the ADK IDE migration; `rmdir *` (added 2025-11-04) enables clean rebuilds.
- Scripts using these commands must validate paths, request confirmation for destructive actions, and keep backups.
- Use this note when configuring local workflows; the broader delivery process lives in `DEVELOPMENT_PROCESS.md`.

## Auto-Approved Commands

### File System Operations
- `mkdir *` – Create project directories and scaffolding.
- `copy *` – Duplicate templates, assets, or generated artifacts.
- `rmdir *` – Remove build or temp directories during cleanup.

### Environment Management
- `$env:GOOGLE_API_KEY="..."` – Inject API credentials required by the ADK stack.

### Process Management
- `Start-Process *` – Launch supporting tools (e.g., IDE, test runners, local services).

## Usage Guidelines
- Validate target paths before running destructive commands (particularly `rmdir *`).
- Prefer relative paths rooted in the repo to avoid accidental system-wide changes.
- Add confirmation prompts or dry-run modes in automated scripts.
- Maintain backups or checkpoints for generated assets that are hard to reproduce.

## Recent Changes

### 2025-11-04
- **Change**: Added `rmdir *` to the auto-approved list.
- **Impact**: Enables automated cleanup of build artifacts, temporary test directories, and IDE component experiments.
- **Example Uses**:
  - Resetting build directories before a clean compile.
  - Clearing temporary UI component sandboxes mid-iteration.
  - Cleaning up files created by development hooks or watchers.

## Related Documentation
- [Development Process](DEVELOPMENT_PROCESS.md)
- [ADK Implementation Requirements](../adk/adk%20implementation%20requirements.txt)
- [ADK IDE Requirements Spec](../../.kiro/specs/adk-ide-implementation/requirements.md)

