@echo off
setlocal
cd /d "%~dp0"
node server\movie-token.js
pause
