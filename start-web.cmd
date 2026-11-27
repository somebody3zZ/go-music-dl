@echo off
REM Fix the Low integrity label on music-dl.exe (caused by the sandboxed workspace) and start the web UI.
cd /d "%~dp0"
echo [1/3] Granting full control on music-dl.exe ...
icacls "%~dp0music-dl.exe" /grant "%USERNAME%:(F)"
echo [2/3] Setting integrity level to Medium ...
icacls "%~dp0music-dl.exe" /setintegritylevel Medium
echo [3/3] Starting web UI at http://localhost:8080/music
echo Keep this window open. Close it to stop the server.
music-dl.exe web
pause
