<#
.SYNOPSIS
One-click Crown launcher build: auto-installs missing prerequisites
(Rust via rustup, Node.js LTS, WebView2, Visual Studio C++ build
tools - official sources only), installs npm dependencies, builds
the release launcher with Tauri, and copies crown-launcher.exe to
the repository root beside the core.
.PARAMETER SkipCopy
Only build; do not copy the exe to the repository root.
.PARAMETER SkipTools
Skip prerequisite auto-install and use your own managed toolchain.
.EXAMPLE
.\launcher\build.ps1
#>
[CmdletBinding()]
param(
    [switch]$SkipCopy,
    [switch]$SkipTools
)

$ErrorActionPreference = 'Stop'
# PS 5.1 can negotiate TLS 1.0; rustup/nodejs.org/GitHub require 1.2+.
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
Set-Location $PSScriptRoot

function Refresh-Path {
    $machine = [Environment]::GetEnvironmentVariable('Path', 'Machine')
    $user = [Environment]::GetEnvironmentVariable('Path', 'User')
    $env:Path = "$machine;$user"
    $cargoBin = Join-Path $env:USERPROFILE '.cargo\bin'
    if (Test-Path -LiteralPath $cargoBin) {
        $env:Path = "$cargoBin;$env:Path"
    }
}

function Invoke-Download {
    param([string]$Url, [string]$OutFile)
    Write-Host "Downloading $Url"
    Invoke-WebRequest -Uri $Url -OutFile $OutFile -UseBasicParsing
}

function Install-Rust {
    Write-Host '[AUTO] Rust not found - downloading the official rustup installer from rustup.rs (one-time)...'
    # rustup-init selects installer-vs-proxy mode from argv0, so the
    # downloaded file MUST keep its official name: rustup-init.exe.
    $exe = Join-Path $env:TEMP 'rustup-init.exe'
    Invoke-Download 'https://static.rust-lang.org/rustup/dist/x86_64-pc-windows-msvc/rustup-init.exe' $exe
    & $exe -y --default-toolchain stable
    if ($LASTEXITCODE -ne 0) { throw "rustup installer failed with exit code $LASTEXITCODE. Install Rust manually from https://rustup.rs/ then re-run this script." }
    Refresh-Path
}

function Install-Node {
    Write-Host '[AUTO] Node.js not found - installing Node.js LTS (one-time)...'
    $done = $false
    if (Get-Command winget -ErrorAction SilentlyContinue) {
        winget install --id OpenJS.NodeJS.LTS -e --accept-package-agreements --accept-source-agreements --silent
        if ($LASTEXITCODE -eq 0) { $done = $true }
    }
    if (-not $done) {
        Write-Host '[AUTO] winget path unavailable - downloading the official Node.js LTS installer from nodejs.org...'
        $index = Invoke-RestMethod 'https://nodejs.org/dist/index.json'
        $lts = $index | Where-Object { $_.lts } | Select-Object -First 1
        if (-not $lts) { throw 'Could not find a Node.js LTS release at nodejs.org. Install Node.js manually from https://nodejs.org/ then re-run.' }
        $version = $lts.version
        $msi = Join-Path $env:TEMP "node-$version-x64.msi"
        Invoke-Download "https://nodejs.org/dist/$version/node-$version-x64.msi" $msi
        $proc = Start-Process msiexec.exe -ArgumentList "/i `"$msi`" /qn /norestart" -Wait -PassThru
        if ($proc.ExitCode -ne 0) { throw "Node.js installer failed with exit code $($proc.ExitCode). Install Node.js manually from https://nodejs.org/ then re-run." }
    }
    Refresh-Path
}

function Test-WebView2 {
    $guid = '{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}'
    $keys = @(
        "HKLM:\SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\$guid",
        "HKLM:\SOFTWARE\Microsoft\EdgeUpdate\Clients\$guid",
        "HKCU:\SOFTWARE\Microsoft\EdgeUpdate\Clients\$guid"
    )
    foreach ($key in $keys) {
        if (Test-Path -LiteralPath $key) {
            $pv = (Get-ItemProperty -LiteralPath $key -ErrorAction SilentlyContinue).pv
            if ($pv) { return $true }
        }
    }
    return $false
}

function Install-WebView2 {
    Write-Host '[AUTO] Microsoft Edge WebView2 runtime not found - downloading the official evergreen installer (one-time)...'
    $exe = Join-Path $env:TEMP 'MicrosoftEdgeWebView2Setup.exe'
    Invoke-Download 'https://go.microsoft.com/fwlink/p/?LinkID=2124703' $exe
    $proc = Start-Process $exe -ArgumentList '/silent', '/install' -Wait -PassThru
    if ($proc.ExitCode -ne 0) { throw "WebView2 installer failed with exit code $($proc.ExitCode). Install it from https://developer.microsoft.com/en-us/microsoft-edge/webview2/ then re-run." }
}

function Get-VsInstallPath {
    $vswhere = Join-Path ${env:ProgramFiles(x86)} 'Microsoft Visual Studio\Installer\vswhere.exe'
    if (Test-Path -LiteralPath $vswhere) {
        $found = & $vswhere -latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath 2>$null
        if ($found) { return ($found | Select-Object -First 1) }
        $found = & $vswhere -latest -products * -property installationPath 2>$null
        if ($found) { return ($found | Select-Object -First 1) }
    }
    return $null
}

function Find-LinkExe {
    # A registered VC++ component is not proof the linker binary exists:
    # look for the actual link.exe (vswhere install root + glob fallbacks).
    $candidates = @()
    $roots = @()
    $vs = Get-VsInstallPath
    if ($vs) { $roots += $vs }
    $roots += (Join-Path $env:ProgramFiles 'Microsoft Visual Studio')
    $roots += (Join-Path ${env:ProgramFiles(x86)} 'Microsoft Visual Studio')
    foreach ($root in $roots) {
        if (-not $root -or -not (Test-Path -LiteralPath $root)) { continue }
        $msvcRoot = Join-Path $root 'VC\Tools\MSVC'
        if (Test-Path -LiteralPath $msvcRoot) {
            Get-ChildItem -LiteralPath $msvcRoot -Directory -ErrorAction SilentlyContinue | ForEach-Object { $candidates += $_.FullName }
        }
        Get-ChildItem -LiteralPath $root -Directory -ErrorAction SilentlyContinue | ForEach-Object {
            $m = Join-Path $_.FullName 'VC\Tools\MSVC'
            if (Test-Path -LiteralPath $m) {
                Get-ChildItem -LiteralPath $m -Directory -ErrorAction SilentlyContinue | ForEach-Object { $candidates += $_.FullName }
            }
        }
    }
    foreach ($cand in ($candidates | Sort-Object -Descending)) {
        foreach ($rel in @('bin\Hostx64\x64\link.exe', 'bin\Hostx86\x64\link.exe')) {
            $candidatePath = Join-Path $cand $rel
            if (Test-Path -LiteralPath $candidatePath) { return $candidatePath }
        }
    }
    return $null
}

function Test-VcTools {
    return [bool](Find-LinkExe)
}

function Get-WindowsSdkVersion {
    $libRoot = Join-Path ${env:ProgramFiles(x86)} 'Windows Kits\10\Lib'
    if (-not (Test-Path -LiteralPath $libRoot)) { return $null }
    $vers = Get-ChildItem -LiteralPath $libRoot -Directory -ErrorAction SilentlyContinue | Where-Object { $_.Name -like '10.*' } | Sort-Object Name -Descending
    foreach ($v in $vers) {
        if (Test-Path -LiteralPath (Join-Path $v.FullName 'um\x64\kernel32.lib')) { return $v }
    }
    return $null
}

function Test-WindowsSdk {
    return [bool](Get-WindowsSdkVersion)
}

function Add-VcToolsToPath {
    # Mimics the VsDevCmd environment (PATH + LIB + INCLUDE) that rustc/cc
    # expect; a plain shell does not have these set (LNK1181 otherwise).
    $link = Find-LinkExe
    $msvcDir = $null
    if ($link) {
        $env:Path = "$(Split-Path $link -Parent);$env:Path"
        Write-Host "Found MSVC linker: $link"
        $msvcDir = Split-Path (Split-Path (Split-Path $link -Parent) -Parent) -Parent
    }
    $sdkVer = Get-WindowsSdkVersion
    if ($sdkVer) {
        $kitsRoot = Join-Path ${env:ProgramFiles(x86)} 'Windows Kits\10'
        $sdkBin = Join-Path (Join-Path (Join-Path $kitsRoot 'bin') $sdkVer.Name) 'x64'
        if (Test-Path -LiteralPath $sdkBin) { $env:Path = "$sdkBin;$env:Path" }

        $libDirs = @()
        if ($msvcDir) { $libDirs += (Join-Path $msvcDir 'lib\x64') }
        $libDirs += (Join-Path $sdkVer.FullName 'um\x64')
        $libDirs += (Join-Path $sdkVer.FullName 'ucrt\x64')

        $incDirs = @()
        if ($msvcDir) { $incDirs += (Join-Path $msvcDir 'include') }
        $sdkIncludeBase = Join-Path (Join-Path $kitsRoot 'Include') $sdkVer.Name
        foreach ($sub in @('shared', 'ucrt', 'um', 'winrt', 'cppwinrt')) { $incDirs += (Join-Path $sdkIncludeBase $sub) }

        $existingLib = @($libDirs | Where-Object { Test-Path -LiteralPath $_ })
        if ($existingLib.Count -gt 0) {
            $joined = $existingLib -join ';'
            if ($env:LIB) { $env:LIB = "$joined;$env:LIB" } else { $env:LIB = $joined }
        }
        $existingInc = @($incDirs | Where-Object { Test-Path -LiteralPath $_ })
        if ($existingInc.Count -gt 0) {
            $joinedInc = $existingInc -join ';'
            if ($env:INCLUDE) { $env:INCLUDE = "$joinedInc;$env:INCLUDE" } else { $env:INCLUDE = $joinedInc }
        }
        Write-Host "Found Windows SDK $($sdkVer.Name) (kernel32.lib present); LIB/INCLUDE set for the build."
    }
}

function Install-VcTools {
    Write-Host '[AUTO] Visual Studio C++ build tools not found - downloading the official Microsoft bootstrapper.'
    Write-Host '[AUTO] This is a large one-time download (several GB) and Windows may ask for permission - click Yes.'
    $exe = Join-Path $env:TEMP 'vs_BuildTools.exe'
    Invoke-Download 'https://aka.ms/vs/17/release/vs_BuildTools.exe' $exe
    $proc = Start-Process $exe -ArgumentList '--passive', '--add', 'Microsoft.VisualStudio.Workload.VCTools', '--includeRecommended' -Wait -PassThru
    # 3010 = success, reboot pending.
    if ($proc.ExitCode -ne 0 -and $proc.ExitCode -ne 3010) { throw "Visual Studio Build Tools installer failed with exit code $($proc.ExitCode). Install manually from https://visualstudio.microsoft.com/downloads/ (Build Tools, VC++ workload) then re-run." }
}

Refresh-Path
if (-not $SkipTools) {
    if (-not (Get-Command cargo -ErrorAction SilentlyContinue)) { Install-Rust }
    if (-not (Get-Command cargo -ErrorAction SilentlyContinue)) { throw 'Rust (cargo) still not found after install. Install it from https://rustup.rs/ then re-run this script.' }
    if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Install-Node }
    if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Node.js still not found after install. Install Node.js 20 or newer from https://nodejs.org/ then re-run this script.' }
    if (-not (Test-WebView2)) { Install-WebView2 }
    if (-not (Test-VcTools)) { Install-VcTools }
    if (-not (Test-VcTools)) { throw 'MSVC linker (link.exe) still not found after install. Open the Visual Studio Installer, repair/modify Build Tools with the C++ (VC++) workload, then re-run.' }
    if (-not (Test-WindowsSdk)) { Install-VcTools }
    if (-not (Test-WindowsSdk)) { throw 'Windows SDK libraries (kernel32.lib) still not found after install. Open the Visual Studio Installer, modify Build Tools and add the Windows 11 SDK component, then re-run.' }
    Write-Host 'All build prerequisites ready.'
} else {
    if (-not (Get-Command cargo -ErrorAction SilentlyContinue)) { throw 'Rust (cargo) not found. Install it from https://rustup.rs/ then re-run this script.' }
    if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Node.js not found. Install Node.js 20 or newer from https://nodejs.org/ then re-run this script.' }
}

Add-VcToolsToPath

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
