# Codeovertcp

Voice-first, agentic, web-based IDE experiments.

## Getting started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Run the development server**

   ```bash
   npm run dev
   ```

   The placeholder web interface and API will be available at [http://localhost:4173](http://localhost:4173).

3. **Build for production (optional)**

   ```bash
   npm run build
   npm start
   ```

## Voice interaction agent

The initial agent focuses on file exploration and lightweight editing inside this repository through speech or typed commands.

Supported command patterns:

- `open file README.md`
- `list files in docs`
- `write file notes/todo.txt with content remember to ship voice agent`
- `append to file notes/todo.txt with add more polish`
- `help`

For each command the agent:

- Runs basic natural-language parsing on the server
- Validates paths so edits stay inside the current Git repository
- Streams back file listings or contents to the placeholder UI
- Persists changes to disk immediately (make sure you keep Git handy!)

## Placeholder web UI

The web client at `/public/index.html` provides:

- Voice capture (Web Speech API), with a manual fallback if the browser does not support it
- Command log showing what you asked versus how the agent responded
- File preview pane that auto-opens when you run `open file …`
- Minimalist quick editor to load/save files without speech
- Repository browser that lists directories and lets you drill down or open individual files

> Tip: the speech recognizer only captures the command; you still decide when to execute it via the “Send Command” button to avoid accidental edits.

## Next steps

- Plug a reasoning LLM behind the `/api/agent` endpoint
- Stream transcription results back to the UI while the agent edits files
- Extend the DSL to support multi-step sequences and git operations
