<#
.SYNOPSIS
Assemble a portable, native-local Crown launcher folder (+ zip) on this PC.
Builds the release exe (unless -SkipBuild), then stages:
  dist-local\CrownLauncher\crown-launcher.exe
  dist-local\CrownLauncher-local.zip
With -WithCore it also copies the core (crown.exe preferred, else the
legacy vodka.exe) and the runtime folders that sit beside it in the
repo root (dlss-int8/, streamline/, fsr/, xess/, dlss/, mfg/, D3D12/,
shader-replace/) when present — drop the folder anywhere and run.
.PARAMETER WithCore
Include the core + runtime folders in the portable pack.
.PARAMETER SkipBuild
Reuse the exe from the last build instead of rebuilding.
.EXAMPLE
.\launcher\package-local.ps1 -WithCore
#>
[CmdletBinding()]
param(
    [switch]$WithCore,
    [switch]$SkipBuild
)

$ErrorActionPreference = 'Stop'
$launcherDir = $PSScriptRoot
$rootDir = Split-Path $launcherDir -Parent
$builtExe = Join-Path $launcherDir 'src-tauri\target\release\crown-launcher.exe'
$outDir = Join-Path $rootDir 'dist-local\CrownLauncher'
$zipPath = Join-Path $rootDir 'dist-local\CrownLauncher-local.zip'

if (-not $SkipBuild) {
    Write-Host 'Building Crown launcher (release)...'
    & (Join-Path $launcherDir 'build.ps1') -SkipCopy
}
if (-not (Test-Path -LiteralPath $builtExe)) {
    throw "Launcher exe not found at $builtExe. Run without -SkipBuild first."
}

if (Test-Path -LiteralPath $outDir) {
    Remove-Item -LiteralPath $outDir -Recurse -Force
}
New-Item -ItemType Directory -Path $outDir -Force | Out-Null
Copy-Item -LiteralPath $builtExe -Destination (Join-Path $outDir 'crown-launcher.exe') -Force
Write-Host "Staged: $outDir\crown-launcher.exe"

# Installer too, when the build produced one.
$bundleDir = Join-Path $launcherDir 'src-tauri\target\release\bundle'
if (Test-Path -LiteralPath $bundleDir) {
    Get-ChildItem -LiteralPath $bundleDir -Recurse -Filter '*.exe' | ForEach-Object {
        Copy-Item -LiteralPath $_.FullName -Destination (Join-Path $outDir $_.Name) -Force
        Write-Host "Staged installer: $($_.Name)"
    }
}

if ($WithCore) {
    $coreExe = $null
    foreach ($name in @('crown.exe', 'vodka.exe')) {
        $candidate = Join-Path $rootDir $name
        if (Test-Path -LiteralPath $candidate) { $coreExe = $candidate; break }
    }
    if ($coreExe) {
        Copy-Item -LiteralPath $coreExe -Destination (Join-Path $outDir (Split-Path $coreExe -Leaf)) -Force
        Write-Host "Staged core: $(Split-Path $coreExe -Leaf)"
    } else {
        Write-Warning 'No crown.exe/vodka.exe found in the repo root — staging launcher only.'
    }
    foreach ($folder in @('dlss-int8', 'streamline', 'fsr', 'xess', 'dlss', 'mfg', 'D3D12', 'shader-replace')) {
        $src = Join-Path $rootDir $folder
        if (Test-Path -LiteralPath $src) {
            Copy-Item -LiteralPath $src -Destination (Join-Path $outDir $folder) -Recurse -Force
            Write-Host "Staged runtime folder: $folder"
        }
    }
}

$readme = @'
Crown launcher - native local build
===================================
This is a real Windows program (crown-launcher.exe), built on your PC.
It is not a website: no browser, no server, nothing to keep running.

Run it:
  1. Put crown-launcher.exe beside the core (crown.exe, or the legacy
     vodka.exe) plus the runtime folders (dlss-int8/, streamline/, ...).
     With -WithCore this pack already contains them.
  2. Double-click crown-launcher.exe.
  3. Pick your game .exe (or use Find my game), choose a preset, Launch.

Needs the Microsoft Edge WebView2 Runtime (preinstalled on Windows 11;
on older Windows install the Evergreen runtime if the launcher asks).
Closing the window hides Crown to the tray; F10 brings it back.
'@
Set-Content -LiteralPath (Join-Path $outDir 'README-LOCAL.txt') -Value $readme -Encoding UTF8

Compress-Archive -Path (Join-Path $outDir '*') -DestinationPath $zipPath -Force
Write-Host "Portable folder: $outDir"
Write-Host "Portable zip:    $zipPath"
Write-Host 'Double-click crown-launcher.exe in the folder to run it natively.'
