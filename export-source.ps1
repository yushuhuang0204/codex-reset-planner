$ErrorActionPreference = 'Stop'
$releaseRoot = Join-Path $PSScriptRoot '.release'
$label = 'codex-reset-planner-0.2.0-' + (Get-Date -Format 'yyyyMMdd-HHmmss')
$stage = Join-Path $releaseRoot $label
New-Item -ItemType Directory -Path $stage -Force | Out-Null
$files = @('README.md','INSTALL.md','.gitignore','package.json','package-lock.json','export-source.ps1','LICENSE')
$files += Get-ChildItem -LiteralPath $PSScriptRoot -File | Where-Object {$_.Extension -in @('.mjs','.cjs','.html','.css','.js','.ps1')} | Select-Object -ExpandProperty Name
foreach ($file in ($files | Select-Object -Unique)) { Copy-Item -LiteralPath (Join-Path $PSScriptRoot $file) -Destination (Join-Path $stage $file) }
foreach ($dir in @('docs','skills','.github','assets')) {
    if (Test-Path -LiteralPath (Join-Path $PSScriptRoot $dir)) { Copy-Item -LiteralPath (Join-Path $PSScriptRoot $dir) -Destination (Join-Path $stage $dir) -Recurse }
}
foreach ($file in @('local-market/.agents/plugins/marketplace.json','local-market/plugins/reset-planner/.codex-plugin/plugin.json')) {
    $target = Join-Path $stage $file
    New-Item -ItemType Directory -Path (Split-Path $target) -Force | Out-Null
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot $file) -Destination $target
}
Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.IO.Compression
$zip = Join-Path $releaseRoot ($label + '.zip')
$archive = [IO.Compression.ZipFile]::Open($zip,[IO.Compression.ZipArchiveMode]::Create)
try {
    Get-ChildItem -LiteralPath $stage -Recurse -Force -File | ForEach-Object {
        $entryName = $_.FullName.Substring($stage.Length + 1).Replace('\','/')
        [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive,$_.FullName,$entryName) | Out-Null
    }
} finally { $archive.Dispose() }
Write-Output $zip
