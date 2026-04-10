@echo off
REM Install Git for Windows using winget with admin privileges
REM Right-click this file and select "Run as Administrator"

echo Installing Git for Windows...
winget install --id Git.Git -e

if %errorlevel% equ 0 (
    echo.
    echo Git installed successfully!
    echo.
    pause
) else (
    echo.
    echo Git installation failed.
    echo Please visit: https://git-scm.com/download/win
    echo and install manually.
    echo.
    pause
)
