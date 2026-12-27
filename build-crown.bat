@echo off
setlocal
cd /d "%~dp0"
echo ============================================
echo  Crown launcher - native local build + run
echo  Builds crown-launcher.exe on THIS PC and
echo  starts it. No browser, no server needed.
echo.
echo  Missing tools (Rust, Node.js, WebView2,
echo  C++ build tools) download AUTOMATICALLY
echo  from their official sites - first run
echo  takes longer, later runs are fast.
echo  If Windows asks permission, click Yes.
echo ============================================
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0launcher\build.ps1"
if errorlevel 1 (
    echo.
    echo BUILD FAILED - the error is shown above.
    echo Copy that text and paste it to Crown support.
    echo Press any key to close this window.
    pause
) else (
    if exist "%~dp0crown-launcher.exe" (
        echo.
        echo Starting Crown launcher...
        start "" "%~dp0crown-launcher.exe"
    ) else (
        echo.
        echo Build finished but crown-launcher.exe was not copied to the repo root.
        echo Look in launcher\src-tauri\target\release\ for the exe and the NSIS installer.
        echo Press any key to close this window.
        pause
    )
)
endlocal
