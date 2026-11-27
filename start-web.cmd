@echo off
REM Start music-dl web UI. Double-click this file in File Explorer.
cd /d "%~dp0"

REM The system Temp folder is not writable here, so keep temp files local.
if not exist "%~dp0data\tmp" mkdir "%~dp0data\tmp" >nul 2>&1
set "TEMP=%~dp0data\tmp"
set "TMP=%~dp0data\tmp"

REM Use a bundled ffmpeg if one sits next to the exe (portable layout),
REM otherwise fall back to the workspace tools copy.
if exist "%~dp0ffmpeg.exe" set "MUSIC_DL_FFMPEG=%~dp0ffmpeg.exe"
if not defined MUSIC_DL_FFMPEG if exist "D:\workspace\tools\ffmpeg\bin\ffmpeg.exe" set "MUSIC_DL_FFMPEG=D:\workspace\tools\ffmpeg\bin\ffmpeg.exe"

echo [1/2] Fixing integrity label on music-dl.exe ...
icacls "%~dp0music-dl.exe" /grant "%USERNAME%:(F)" >nul 2>&1
icacls "%~dp0music-dl.exe" /setintegritylevel Medium >nul 2>&1
echo [2/2] Starting web UI at http://localhost:8080/music
if defined MUSIC_DL_FFMPEG echo   ffmpeg: %MUSIC_DL_FFMPEG%
echo   temp  : %TEMP%
echo Keep this window open. Close it to stop the server.
echo.
music-dl.exe web
echo.
echo Server stopped.
pause
