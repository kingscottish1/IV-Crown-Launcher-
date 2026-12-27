@echo off
setlocal
cd /d "%~dp0"
echo ============================================
echo  Crown launcher - native local build + run
echo  Builds crown-launcher.exe on THIS PC and
echo  starts it. No browser, no server needed.
echo ============================================
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0launcher\build.ps1"
if errorlevel 1 goto :failed
echo.
if exist "%~dp0crown-launcher.exe" (
    echo Starting Crown launcher...
    start "" "%~dp0crown-launcher.exe"
) else (
    echo Build finished but crown-launcher.exe was not copied to the repo root.
    echo Look in launcher\src-tauri\target\release\ for the exe and the NSIS installer.
)
goto :end
:failed
echo.
echo Build failed - read the error above.
echo Common fixes: install Rust from https://rustup.rs/ and Node.js 20+
echo or newer from https://nodejs.org/, then double-click this file again.
:end
echo.
pause
endlocal
