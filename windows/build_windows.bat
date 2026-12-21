@echo off
setlocal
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
    pause
    exit /b 1
  )
)

if not exist ".venv" (
  echo Creating virtual environment in .venv...
  %PYTHON_CMD% -m venv .venv
)

call ".venv\Scripts\activate.bat"
python -m pip install --upgrade pip
pip install -r requirements.txt pyinstaller

echo Building standalone Windows executable (.exe)...
pyinstaller ^
  --noconfirm ^
  --onefile ^
  --name "GPA-Rescue" ^
  --add-data "index.html;." ^
  --add-data "admin.html;." ^
  --add-data "sample_questions.txt;." ^
  --add-data "css;css" ^
  --add-data "js;js" ^
  --add-data "assets;assets" ^
  app.py

echo.
echo Build complete! Your Windows app is ready at:
echo   dist\GPA-Rescue.exe
pause
