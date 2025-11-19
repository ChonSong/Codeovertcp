# ADK-IDE Future Improvement Ideas

Lightweight backlog capturing enhancements that could meaningfully elevate the ADK-IDE experience once current requirements stabilize.

| Idea | Description | Value | Relative Effort |
| --- | --- | --- | --- |
| Multi-Agent Performance Telemetry | Extend the existing Observability Dashboard with agent-level latency/throughput leaderboards plus KV-cache hit tracking so bottlenecks become obvious during live sessions. | Speeds up root-cause analysis and highlights autoscaling opportunities. | Medium |
| Expanded Playwright Coverage Packs | Layer optional Playwright “packs” (HTML Studio pack, Memory Explorer pack) on top of the core smoke suite, gated by tags so teams can opt-in per PR. | Keeps automated user testing modular while unlocking deeper UX regression signals. | Low |
| Talk & View Latency Budgets | Implement a latency budget model that compares real-time audio round-trip metrics against the sub-500 ms target, emitting guardrail events when budgets are exceeded. | Maintains voice-mode quality as new multimodal features roll out. | Medium |
| AI-Powered HTML Studio Assist | Add a Developing Agent-powered “Suggest Fix” action inside the HTML Studio that reads Monaco diagnostics and proposes in-place patches via MCP. | Bridges AI assistance directly into the editing workflow, speeding iteration. | Medium |
| Secure Workspace Templates | Provide ArtifactService-backed workspace templates with baked-in RBAC defaults (e.g., frontend-only vs. full-stack) to accelerate onboarding and enforce least privilege. | Simplifies enterprise rollout while tightening security posture. | Medium |

## Notes
- Ideas should be revisited during quarterly planning; keep the list lean by moving executed work into the main requirements once committed.
- Capture new suggestions through engineering design docs or retro notes, then summarize here before promoting to formal requirements.

