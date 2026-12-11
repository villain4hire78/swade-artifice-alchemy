[CmdletBinding()]
param(
    [Parameter(Mandatory=$true)][string]$SourceRoot,
    [string]$ModuleRoot = (Split-Path -Parent $PSScriptRoot),
    [switch]$VerifyOnly
)
$ErrorActionPreference = 'Stop'
$map = @(Get-Content -Raw -LiteralPath (Join-Path $PSScriptRoot '../data/asset-map.json') | ConvertFrom-Json)
if ($map.Count -ne 268) { throw 'Unexpected component icon map count.' }
if (!(Test-Path -LiteralPath $ModuleRoot -PathType Container)) { throw "Module root missing: $ModuleRoot" }
if (!$VerifyOnly -and !(Test-Path -LiteralPath $SourceRoot -PathType Container)) { throw "Source root missing: $SourceRoot" }
$missing = @(); $work = @()
foreach ($entry in $map) {
    $src = Join-Path $SourceRoot ($entry.source.Replace('/', '\'))
    $dst = Join-Path $ModuleRoot ($entry.destination.Replace('/', '\'))
    $check = if ($VerifyOnly) { $dst } else { $src }
    if (!(Test-Path -LiteralPath $check -PathType Leaf)) { $missing += $check; continue }
    # Check PNG signature before staging; no silent substitutions.
    $stream = [System.IO.File]::OpenRead($check)
    try { $bytes = New-Object byte[] 8; $n = $stream.Read($bytes,0,8) } finally { $stream.Dispose() }
    if ($n -ne 8 -or [BitConverter]::ToString($bytes) -ne '89-50-4E-47-0D-0A-1A-0A') { $missing += "Invalid PNG: $check"; continue }
    $work += [PSCustomObject]@{Source=$src;Destination=$dst}
}
if ($missing.Count) { $missing | ForEach-Object { Write-Warning $_ }; throw "Asset preflight failed: $($missing.Count). No copies attempted." }
if (!$VerifyOnly) {
    foreach ($entry in $work) {
        New-Item -ItemType Directory -Force -Path (Split-Path -Parent $entry.Destination) | Out-Null
        Copy-Item -LiteralPath $entry.Source -Destination $entry.Destination -Force
        if ((Get-FileHash -Algorithm SHA256 -LiteralPath $entry.Source).Hash -ne (Get-FileHash -Algorithm SHA256 -LiteralPath $entry.Destination).Hash) { throw "Copy checksum mismatch: $($entry.Destination)" }
    }
}
Write-Host "Verified $($work.Count) component icon paths. VerifyOnly=$VerifyOnly"
