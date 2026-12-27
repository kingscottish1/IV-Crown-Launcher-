@echo off
setlocal
cd /d "%~dp0"
echo ============================================
echo  Crown launcher - native local build + run
echo  Builds crown-launcher.exe on THIS PC and
echo  starts it. No browser, no server needed.
echo  This window stays open so you can read
echo  any errors.
echo ============================================
echo.
set "FAILED=0"
where cargo >nul 2>nul
if errorlevel 1 (
    echo [MISSING] Rust / Cargo not found on this PC.
    echo Install Rust from https://rustup.rs/ then double-click this file again.
    set "FAILED=1"
)
where node >nul 2>nul
if errorlevel 1 (
    echo [MISSING] Node.js not found on this PC.
    echo Install Node.js 20 or newer from https://nodejs.org/ then double-click this file again.
    set "FAILED=1"
)
if "%FAILED%"=="0" (
    powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0launcher\build.ps1"
    if errorlevel 1 (
        echo.
        echo BUILD FAILED - the error is shown above.
        echo Copy that text and paste it to Crown support.
        set "FAILED=1"
    )
)
if "%FAILED%"=="0" (
    if exist "%~dp0crown-launcher.exe" (
        echo.
        echo Starting Crown launcher...
        start "" "%~dp0crown-launcher.exe"
    ) else (
        echo.
        echo Build finished but crown-launcher.exe was not copied to the repo root.
        echo Look in launcher\src-tauri\target\release\ for the exe and the NSIS installer.
    )
)
echo.
echo Press any key to close this window.
pause
endlocal
