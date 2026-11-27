@echo off
REM Rebuild music-dl.exe at normal privileges.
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
echo Rebuilding music-dl.exe ...
go build -o music-dl.exe.new ./cmd/music-dl
if errorlevel 1 (
  echo BUILD FAILED
  pause
  exit /b 1
)
move /y music-dl.exe.new music-dl.exe >nul
echo Done. Run start-web.cmd
pause
