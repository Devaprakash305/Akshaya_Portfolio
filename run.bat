@echo off
title Personal Portfolio Launcher
echo ==============================================
echo   STARTING PORTFOLIO SYSTEM
echo ==============================================
cd /d "%~dp0"

echo Activating Python virtual environment...
if not exist venv (
    echo Error: Virtual environment 'venv' not found. Please run installation steps first.
    pause
    exit /b
)

:: Automatically open browser to portfolio URL after a 2-second delay
echo Launching your portfolio website in the browser...
start /b cmd /c "timeout /t 2 >nul && start http://127.0.0.1:5000"

:: Start the Flask app
echo Starting Flask web server...
call venv\Scripts\activate
python app.py

pause
