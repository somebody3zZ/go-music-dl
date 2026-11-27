@echo off
REM Build the single-file portable music-dl.exe: web UI on double-click with
REM ffmpeg embedded in the executable. Requires Go on PATH.
REM
REM The embedded copy is staged from the workspace ffmpeg build, then removed
REM again so the 130+ MB binary is never committed. Safe to re-run.
setlocal EnableExtensions
cd /d "%~dp0"

set "FFMPEG_SRC=D:\workspace\tools\ffmpeg\bin\ffmpeg.exe"
set "ASSET_DIR=internal\portable\assets"
set "ASSET_FFMPEG=%ASSET_DIR%\ffmpeg.exe"
set "OUT_DIR=dist"
set "OUT_EXE=%OUT_DIR%\music-dl.exe"

if not exist "%FFMPEG_SRC%" (
  echo [ERROR] ffmpeg not found: %FFMPEG_SRC%
  exit /b 1
)

if not exist "%ASSET_DIR%" mkdir "%ASSET_DIR%" >nul 2>&1
if not exist "%OUT_DIR%" mkdir "%OUT_DIR%" >nul 2>&1

echo [1/3] Staging ffmpeg for embedding ...
if exist "%ASSET_FFMPEG%" del /f /q "%ASSET_FFMPEG%" >nul 2>&1
copy /y "%FFMPEG_SRC%" "%ASSET_FFMPEG%" >nul
if errorlevel 1 goto :failed

echo [2/3] Building portable exe ^(tags: portable^) ...
if exist "%OUT_EXE%" del /f /q "%OUT_EXE%" >nul 2>&1
REM "go" may be a .cmd shim on PATH; CALL keeps this script's flow after it.
call go build -tags portable -trimpath -ldflags "-s -w" -o "%OUT_EXE%" ./cmd/music-dl
if errorlevel 1 goto :failed

echo [3/3] Cleaning staged ffmpeg ...
del /f /q "%ASSET_FFMPEG%" >nul 2>&1
if exist "%ASSET_FFMPEG%" echo [WARN] Could not remove %ASSET_FFMPEG% - delete it manually.

if not exist "%OUT_EXE%" (
  echo [ERROR] Build finished but %OUT_EXE% is missing.
  exit /b 1
)

for %%F in ("%OUT_EXE%") do echo [OK] %%~fF  ^(%%~zF bytes^)
echo Done. Double-click %OUT_EXE% to open the web UI.
exit /b 0

:failed
del /f /q "%ASSET_FFMPEG%" >nul 2>&1
del /f /q "%OUT_EXE%" >nul 2>&1
echo [ERROR] Portable build failed - see the Go output above.
exit /b 1
