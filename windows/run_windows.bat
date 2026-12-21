@echo off
setlocal
REM Always run relative to the repository root
cd /d "%~dp0\.."

where py >nul 2>nul
if %ERRORLEVEL%==0 (
  set "PYTHON_CMD=py -3"
) else (
  where python >nul 2>nul
  if %ERRORLEVEL%==0 (
    set "PYTHON_CMD=python"
  ) else (
    echo Error: Python 3 is not installed or not in PATH.
    echo Download it from https://www.python.org/downloads/ and check "Add Python to PATH".
    pause
    exit /b 1
  )
)

if exist ".venv\Scripts\python.exe" (
  set "RUNNER=.venv\Scripts\python.exe"
) else (
  set "RUNNER=%PYTHON_CMD%"
)

echo Starting GPA Rescue (Windows Offline App)...
%RUNNER% app.py %*
if %ERRORLEVEL% neq 0 (
  pause
)
