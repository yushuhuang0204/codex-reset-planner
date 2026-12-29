$ErrorActionPreference = 'Stop'
try {
    & (Join-Path $PSScriptRoot 'uninstall-local.ps1')
    & (Join-Path $PSScriptRoot 'install-local.ps1')
} catch {
    Write-Host ('Reinstall stopped: ' + $_.Exception.Message) -ForegroundColor Red
    exit 1
}
