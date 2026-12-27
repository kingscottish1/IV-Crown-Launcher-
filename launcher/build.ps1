<#
.SYNOPSIS
One-click Crown launcher build: checks prerequisites, installs npm
dependencies if needed, builds the release launcher with Tauri, and
copies crown-launcher.exe to the repository root beside the core.
.PARAMETER SkipCopy
Only build; do not copy the exe to the repository root.
.EXAMPLE
.\launcher\build.ps1
#>
[CmdletBinding()]
param(
    [switch]$SkipCopy
)

$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

if (-not (Get-Command cargo -ErrorAction SilentlyContinue)) {
    throw 'Rust (cargo) not found. Install it from https://rustup.rs/ then re-run this script.'
}
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    throw 'Node.js not found. Install Node.js 20 or newer from https://nodejs.org/ then re-run this script.'
}

if (Test-Path -LiteralPath 'package-lock.json') {
    Write-Host 'Installing npm dependencies (npm ci)...'
    npm ci
} else {
    Write-Host 'Installing npm dependencies...'
    npm install
}
if ($LASTEXITCODE -ne 0) { throw "npm install failed with exit code $LASTEXITCODE" }

Write-Host 'Building Crown launcher (release)...'
npm run tauri build
if ($LASTEXITCODE -ne 0) { throw "tauri build failed with exit code $LASTEXITCODE" }

$built = Join-Path $PSScriptRoot 'src-tauri\target\release\crown-launcher.exe'
if (-not (Test-Path -LiteralPath $built)) {
    throw "Build finished but the exe was not found at $built (check the output above)."
}

if (-not $SkipCopy) {
    $dest = Join-Path (Split-Path $PSScriptRoot -Parent) 'crown-launcher.exe'
    Copy-Item -LiteralPath $built -Destination $dest -Force
    Write-Host "Copied launcher beside the core: $dest"
    Write-Host 'Run crown-launcher.exe from the repository root (or any Crown folder containing the core).'
} else {
    Write-Host "Built: $built"
}
