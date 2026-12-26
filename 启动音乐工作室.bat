@echo off
setlocal
cd /d "%~dp0"
title SONORA Music Studio Local Server

where python >nul 2>nul
if errorlevel 1 goto try_py_launcher
python "%~dp0server.py"
if not errorlevel 1 goto end

:try_py_launcher
where py >nul 2>nul
if errorlevel 1 goto try_node
py -3 "%~dp0server.py"
if not errorlevel 1 goto end

:try_node
where node >nul 2>nul
if errorlevel 1 goto no_runtime
node "%~dp0server.js"
goto end

:no_runtime
echo.
echo [SONORA] Python or Node.js could not be started.
echo Please open a terminal (cmd) in this folder and run:
echo   python -m http.server 8080
echo Then open http://127.0.0.1:8080 in your browser.
echo.
pause

:end
endlocal
