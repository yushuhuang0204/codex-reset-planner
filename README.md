# Codex Reset Reminder & Planner

Get notified about upcoming Codex resets and plan your remaining usage before the next reset.

**v0.2.0 local alpha — source-based installation.** Independent community project, not affiliated with OpenAI. Data: [codex-reset.com](https://codex-reset.com/).

[中文说明](docs/README.zh-CN.md) · [Installation](INSTALL.md) · [Architecture](docs/ARCHITECTURE.md) · [Release checklist](docs/RELEASE.md)

## Three distinct events

| Event | Source | Meaning |
| --- | --- | --- |
| Five-hour quota refresh | Local Codex account | Regular short-window renewal |
| Weekly quota refresh | Local Codex account | Regular weekly renewal |
| Extra promotional reset | Public reset tracker | Additional reset, independent of regular renewals |

A forecast deadline is a range, not an exact execution time. A tracker record does not establish when your account received a reset. If an announcement addresses subscribers without specifying a plan, planning assumes all subscription plans are eligible; this is a product assumption.

## Features

- Automatic quota reads through the signed-in Codex app-server.
- Extra reset forecasts and latest recorded reset, clearly separated from normal quota refreshes.
- Theoretical usage capacity before the earlier of a promotional reset deadline or weekly renewal. Conversion between quota pools is estimated from local observations, never assumed equal.
- Compact desktop companion, expandable details, system tray and an MCP panel resource.
- Windows notification attempts, persistent unread highlighting and manual acknowledgment. Acknowledged cards turn green; material changes become unread again.
- Hidden-window monitoring while Codex runs. Closing the floating window hides it; closing Codex pauses collection.
- MCP service startup launches the monitor; periodic health checks attempt recovery. The status script verifies activity without starting it.

## Requirements

Windows, Node.js 26+, npm, a signed-in Codex desktop and CLI on PATH. Tested with Windows PowerShell 5.1. Other operating systems are not supported by this version.

## Install

Download or clone this repository. In its directory run:

```powershell
npm ci
.\install-local.ps1
```

Open Codex and enable the plugin if needed. Wait about a minute, without manually opening the companion or invoking its tools, then run:

```powershell
.\check-monitor.ps1
```

PASS means the process, heartbeat and latest collection are healthy. A hidden window is normal. Use the tray menu or ask Codex to show the Reset Planner companion.

The installer generates a machine-local MCP configuration pointing at this checkout. **Keep the checkout and node_modules in place.** The internal selector remains `reset-planner@reset-planner-local` for compatibility; the public project name is Codex Reset Reminder & Planner.

Exit Codex completely before running `.\reinstall-local.ps1` or `.\uninstall-local.ps1`. Local history and acknowledgments are preserved. See [INSTALL.md](INSTALL.md).

## Development

```powershell
npm test
npm run build
npm run test:integration
npm run release:source
```

Unit tests are offline. Integration tests need an account and network, and MCP startup launches background monitoring. No model task is run to collect quotas. Source export creates a curated ZIP under .release; do not ZIP the entire working directory.

## Privacy and limitations

.cache contains quota observations, a hashed account identifier, window position, heartbeat and notice acknowledgments. It is excluded from Git and source exports. Credentials are not copied into the repository; public tracker requests do not attach account quotas or identifiers.

Automatic startup depends on Codex loading the enabled MCP service. Reinstallation and background monitoring were verified on the development machine, not across all host versions. Offline periods, sleep, disabled plugins and Windows notification settings can prevent timely alerts. A notification attempt is not proof of receipt.

Planning is a theoretical capacity ceiling, including partial final windows; it cannot guarantee task throughput. Conversion estimates vary with usage. The tracker is third-party and can be delayed or ambiguous. Dragging/position restoration, actual system notification delivery and host panel rendering require broader testing. UI text is primarily Chinese. This is not a standalone installer or a generally available marketplace release.

## License

Licensed under the [MIT License](LICENSE). Dependencies retain their own licenses.
