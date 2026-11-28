@echo off
REM Rebuild music-dl.exe, then start the web UI.
REM Run this by double-clicking in File Explorer.
REM Pass /nostart to only rebuild without launching the server.
setlocal
set "GOROOT=D:\workspace\tools\go"
set "GOPATH=D:\workspace\.go"
set "GOMODCACHE=D:\workspace\.go\pkg\mod"
set "GOCACHE=D:\workspace\.go\cache\build"
set "GOPROXY=https://goproxy.cn,direct"
set "TMP=D:\workspace\.go\tmp"
set "TEMP=D:\workspace\.go\tmp"
set "TMPDIR=D:\workspace\.go\tmp"
if not exist "D:\workspace\.go\tmp" mkdir "D:\workspace\.go\tmp"
set "PATH=%GOROOT%\bin;%PATH%"
cd /d "%~dp0"
echo [1/4] Building ...
go build -o music-dl.exe.new ./cmd/music-dl
if errorlevel 1 goto build_failed
if not exist music-dl.exe.new goto build_failed

echo [2/4] Replacing music-dl.exe ...
if exist music-dl.exe (
  del /f /q music-dl.exe >nul 2>&1
  if exist music-dl.exe goto replace_failed
)
move /y music-dl.exe.new music-dl.exe >nul 2>&1
if errorlevel 1 goto replace_failed
if not exist music-dl.exe goto replace_failed

echo [3/4] Fixing integrity label ...
icacls music-dl.exe /grant "%USERNAME%:(F)" >nul 2>&1
icacls music-dl.exe /setintegritylevel Medium >nul 2>&1

if /i "%~1"=="/nostart" goto built_only

echo [4/4] Starting web UI ...
echo.
call "%~dp0start-web.cmd"
exit /b 0

:built_only
echo.
echo Done. Skipped starting the web UI because /nostart was passed.
exit /b 0

:build_failed
echo.
echo BUILD FAILED. Scroll up for the go error.
del /f /q music-dl.exe.new >nul 2>&1
pause
exit /b 1

:replace_failed
echo.
echo REPLACE FAILED: cannot delete the existing music-dl.exe.
echo Two possible reasons:
echo   1) the server is still running - close its window first
echo   2) this script was started from a restricted/sandboxed terminal,
echo      so the new file has a lower integrity label than the old one.
echo Fix: close the server window, then DOUBLE-CLICK this script in File Explorer.
echo.
del /f /q music-dl.exe.new >nul 2>&1
pause
exit /b 1
