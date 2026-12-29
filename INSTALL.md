# Installation and reinstall verification (Windows)

Requirements: Node.js 26+, npm, signed-in Codex desktop and the codex CLI on PATH. Windows PowerShell 5.1 is supported. This is a source checkout, not a standalone executable.

## First installation

Open PowerShell in the downloaded repository directory:

```powershell
npm ci
.\install-local.ps1
```

The installer builds the panel, registers the local marketplace and installs reset-planner@reset-planner-local. Its generated local-market/plugins/reset-planner/.mcp.json contains this checkout's absolute path. It is intentionally not distributed. Keep this folder and node_modules in place. Do not rename or move it after installation without reinstalling. If a marketplace with the same name points elsewhere, the installer stops instead of silently switching it.

## Reinstall

Fully exit Codex first, then run in a separate PowerShell:

```powershell
.\reinstall-local.ps1
```

If Codex is still running, uninstall stops and reports process IDs; installation will not continue. The script removes the plugin and stops this project's companion, then rebuilds and reinstalls. Sources, marketplace registration and local history remain.

## Verify automatic startup

Open Codex and enable the plugin if needed. Do not manually open the floating window or call a plugin tool. Wait about one minute, then run:

```powershell
.\check-monitor.ps1
```

PASS means the monitor process exists, heartbeat is recent and collection is healthy. The check does not launch the monitor. windowVisible=False is expected for background startup. A paused/degraded result is not a successful collection check.

After this passes, open the companion through its tray menu or Codex tool. Hide it with ×, then check again. It should keep monitoring. Repeat after exiting and reopening Codex.

## Notifications

New extra-reset previews appear as unread yellow cards. Clicking the system notification opens the window but does not acknowledge it. Click “我已知晓” to acknowledge and turn the card green. Acknowledgments and unread state survive reinstall; changed preview content or deadline becomes unread again. Windows may suppress system banners. A preserved old notice not producing another banner does not mean monitoring stopped.

## Uninstall

Exit Codex and run .\uninstall-local.ps1. Do not manually delete Codex cache folders. Local .cache history is retained by design; inspect it separately before sharing files.

## Troubleshooting

Run .\install-local.ps1 -CheckOnly for read-only marketplace/path verification. Native command JSON is decoded as UTF-8, including in Windows PowerShell 5.1. If execution policy blocks scripts, follow your organization's policy; do not weaken it merely to install this alpha. Stop after any error and preserve the output.

Only source files should go to GitHub. Use npm run release:source for a curated ZIP. The source archive intentionally contains no node_modules, dist, local MCP configuration, user caches or historical prototypes.
