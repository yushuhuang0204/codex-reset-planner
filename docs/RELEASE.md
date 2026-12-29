# Release checklist

Suggested GitHub repository name: codex-reset-planner. Display name: Codex Reset Reminder & Planner. Current version: 0.2.0 alpha.

- Run npm ci, npm test, npm run build.
- On Windows with a signed-in account, run npm run test:integration (starts a monitor).
- Exit Codex, reinstall, reopen Codex without manually launching the companion, and run check-monitor.ps1. Repeat on a second machine.
- Verify hidden monitoring, notification delivery, unread acknowledgment, updated notice re-alerting, dragging, position restore and uninstall cleanup.
- Verify host panel rendering separately from MCP metadata tests.
- Review quota-cache concurrency, failure recovery and public source semantics before general availability.
- MIT license selected by the owner; LICENSE included.
- Run npm run release:source; review the curated archive. Never include account caches, local MCP absolute paths, credentials, node_modules or private logs.
- Publish as an alpha, documenting unresolved items rather than claiming universal startup or notification reliability.

No repository, remote, release or public upload has been created by this preparation step.
