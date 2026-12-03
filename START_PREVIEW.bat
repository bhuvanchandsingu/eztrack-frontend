@echo off
cd /d "%~dp0"
echo Open http://localhost:8001 in your browser.
py -m http.server 8001 --directory dist
pause
