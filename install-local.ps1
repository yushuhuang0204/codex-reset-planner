param([switch]$CheckOnly)
$ErrorActionPreference = 'Stop'
$projectRoot = $PSScriptRoot
Get-Command codex -ErrorAction Stop | Out-Null
Get-Command node -ErrorAction Stop | Out-Null
if (-not (Test-Path -LiteralPath (Join-Path $projectRoot 'node_modules/electron/dist/electron.exe'))) {
    throw 'Dependencies missing. Run npm ci in the project directory first.'
}
Push-Location $projectRoot
$previousConsoleEncoding = [Console]::OutputEncoding
$previousOutputEncoding = $OutputEncoding
try {
    [Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
    $OutputEncoding = [Text.UTF8Encoding]::new($false)
    if (-not $CheckOnly) {
    node build.mjs
    if ($LASTEXITCODE -ne 0) { throw 'Build failed.' }
    $mcp = @{mcpServers=@{'reset-planner'=@{command='node';args=@('--use-system-ca','--use-env-proxy',(Join-Path $projectRoot 'server.mjs'))}}}
    $json = $mcp | ConvertTo-Json -Depth 8
    [IO.File]::WriteAllText((Join-Path $projectRoot 'local-market/plugins/reset-planner/.mcp.json'), $json, [Text.UTF8Encoding]::new($false))
    }
    $list = codex plugin marketplace list --json
    if ($LASTEXITCODE -ne 0) { throw 'Cannot list marketplaces.' }
    $market = (($list -join "`n") | ConvertFrom-Json).marketplaces | Where-Object name -eq 'reset-planner-local'
    $expected = Join-Path $projectRoot 'local-market'
    if ($market -and [IO.Path]::GetFullPath($market.root) -ne [IO.Path]::GetFullPath($expected)) { throw 'Marketplace points to another folder. Resolve this before installation.' }
    if ($CheckOnly) { Write-Host 'PASS: UTF-8 marketplace JSON and project path validated. No installation changes made.'; return }
    if (-not $market) {
        codex plugin marketplace add $expected --json
        if ($LASTEXITCODE -ne 0) { throw 'Marketplace installation failed.' }
    }
    codex plugin add reset-planner@reset-planner-local --json
    if ($LASTEXITCODE -ne 0) { throw 'Plugin installation failed.' }
    Write-Host 'Installed. Open Codex, enable Reset Planner if needed, then run check-monitor.ps1. Do not manually open the companion during auto-start verification.'
} finally {
    [Console]::OutputEncoding = $previousConsoleEncoding
    $OutputEncoding = $previousOutputEncoding
    Pop-Location
}
