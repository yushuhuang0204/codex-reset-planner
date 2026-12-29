# Architecture

## Runtime

Codex loads server.mjs (MCP stdio). It serves the bundled panel and starts monitor-launch.mjs, which ensures the Electron companion is alive. companion.cjs owns collection, Windows notifications, tray and persisted acknowledgments. preload.cjs exposes a narrow IPC bridge; renderer code has no Node access. Closing the window hides it.

engine.mjs combines usage.mjs account reads and the public forecast API, with a shared one-minute cache. planner.mjs validates source freshness and deadlines. plan-text.mjs and forecast-text.mjs format distinct quota/reset concepts. notice-state.cjs implements versioned acknowledgment state. announcement.cjs accepts explicit future signals only.

## File map

- Desktop: companion.cjs, companion.html, companion.css, companion-renderer.js, preload.cjs.
- MCP panel: server.mjs, widget-auto.js, build.mjs, generated dist/widget.html.
- Logic: usage.mjs, engine.mjs, planner.mjs, announcement.cjs, notice-state.cjs and text formatters.
- Tests: test.mjs, engine.test.mjs, notice.test.mjs, smoke.mjs.
- Install: local-market definitions and PowerShell scripts. .mcp.json is generated per checkout and excluded from source control.
- Local-only: .cache, node_modules, archive/local-prototypes, .release.

## Boundaries

No task execution, credit redemption, or quota-consuming model work is automated. Cached samples are local. The current cache is shared between processes without a cross-process transaction lock; crash/recovery and concurrent reads need further hardening before a broad release. Host plugin loading is required for automatic startup; no Windows logon service is installed.
