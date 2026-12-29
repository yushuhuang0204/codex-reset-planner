$ErrorActionPreference = 'Stop'
$file = Join-Path $PSScriptRoot '.cache/monitor-status.json'
if (-not (Test-Path -LiteralPath $file)) { Write-Host 'NOT VERIFIED: no monitor heartbeat yet.'; exit 1 }
$state = Get-Content -LiteralPath $file -Raw | ConvertFrom-Json
$age = ([DateTimeOffset]::UtcNow - [DateTimeOffset]$state.heartbeatAt).TotalSeconds
$process = Get-Process -Id $state.pid -ErrorAction SilentlyContinue
$expected = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot 'node_modules/electron/dist/electron.exe'))
if (-not $process -or $process.Path -ne $expected -or $age -lt 0 -or $age -gt 90 -or $state.mode -eq 'stopped') {
    Write-Host 'NOT RUNNING: process missing or heartbeat stale. Opening the UI would not prove automatic startup.'
    exit 1
}
$state | Select-Object mode,heartbeatAt,lastCheckAt,windowVisible,usageError,forecastState | Format-List
if ($state.mode -ne 'monitoring') { Write-Host 'Process is alive, but collection is paused, degraded or not yet verified.'; exit 2 }
Write-Host 'PASS: monitor is running. This check does not start it.'
