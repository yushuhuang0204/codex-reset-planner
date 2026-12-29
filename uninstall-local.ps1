$ErrorActionPreference = 'Stop'
$codexDesktop = Get-Process ChatGPT -ErrorAction SilentlyContinue | Where-Object {$_.Path -like '*OpenAI.Codex*'}
if ($codexDesktop) {
    $codexDesktop | Select-Object Id,ProcessName | Format-Table | Out-Host
    throw 'Codex desktop is still running (process IDs above). Quit Codex completely, then rerun reinstall-local.ps1 in a separate PowerShell window. No plugin was removed.'
}
codex plugin remove reset-planner@reset-planner-local --json
if ($LASTEXITCODE -ne 0) { throw 'Plugin removal failed; monitor not stopped.' }
$runtimePath = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot 'node_modules/electron/dist/electron.exe'))
Get-Process electron -ErrorAction SilentlyContinue | Where-Object {$_.Path -eq $runtimePath} | Stop-Process
Write-Host 'Plugin removed and this project monitor stopped. Source files, marketplace and local history preserved.'
