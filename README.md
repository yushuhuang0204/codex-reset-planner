# Codex Reset Reminder & Planner

Keep track of Codex quota refreshes, get extra reset alerts, and plan your remaining usage from a compact Windows desktop companion.

**v0.2.0 local alpha — source-based installation.** Independent community project, not affiliated with OpenAI. Data: [codex-reset.com](https://codex-reset.com/).

[中文说明](docs/README.zh-CN.md) · [Installation](INSTALL.md) · [Architecture](docs/ARCHITECTURE.md) · [Release checklist](docs/RELEASE.md)

![Codex Reset Planner: quota refresh cards and weekly remaining quota](assets/readme-en/01-overview.png)

*Feature illustration using demo data, adapted from the product’s visual design; not a full application screenshot. The desktop companion and embedded panel support English and Chinese; use the language button to switch.*

## What it helps you do

- **See what resets next.** View five-hour and weekly quota refreshes separately from extra promotional resets.
- **Plan before the next reset.** Check remaining weekly quota and available windows, with capacity estimates based on local observations. Insufficient observations are shown explicitly.
- **Keep track of new announcements.** Unread announcements stay highlighted until you acknowledge them. Material updates become unread again.

<details>
<summary>See usage planning and reminder illustrations</summary>

### Plan your remaining usage

![Usage planning: remaining quota, capacity estimate status and available windows](assets/readme-en/02-planning.png)

Capacity is a theoretical estimate, not guaranteed task throughput. The quota and windows shown here are demo data.

### Acknowledge announcements

![A yellow unread announcement turns green after acknowledgment](assets/readme-en/03-confirmation.png)

Acknowledgments persist across restarts. System notification delivery depends on Windows settings and runtime conditions.

</details>

## Language

Use **EN / 中文** in the desktop companion or embedded panel to switch languages. Each view remembers its choice locally. On first use, Chinese system languages select Chinese; other system languages select English. Source announcements retain their original text.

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

Planning is a theoretical capacity ceiling, including partial final windows; it cannot guarantee task throughput. Conversion estimates vary with usage. The tracker is third-party and can be delayed or ambiguous. Dragging/position restoration, actual system notification delivery and host panel rendering require broader testing. The desktop companion and embedded panel support English and Chinese. Tray menus and new Windows notifications follow the desktop companion language. This is not a standalone installer or a generally available marketplace release.

## License

Licensed under the [MIT License](LICENSE). Dependencies retain their own licenses.
