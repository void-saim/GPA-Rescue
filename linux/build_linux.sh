#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
cd "${ROOT_DIR}"

if ! command -v python3 >/dev/null 2>&1; then
  echo "Error: python3 is required to build the Linux executable."
  exit 1
fi

if [ ! -d "${ROOT_DIR}/.venv" ]; then
  echo "Creating virtual environment in .venv..."
  python3 -m venv "${ROOT_DIR}/.venv"
fi

source "${ROOT_DIR}/.venv/bin/activate"
pip install --upgrade pip
pip install -r "${ROOT_DIR}/requirements.txt" pyinstaller

echo "Building standalone Linux executable..."
pyinstaller \
  --noconfirm \
  --onefile \
  --name "GPA-Rescue" \
  --add-data "index.html:." \
  --add-data "admin.html:." \
  --add-data "sample_questions.txt:." \
  --add-data "css:css" \
  --add-data "js:js" \
  --add-data "assets:assets" \
  app.py

echo ""
echo "Build complete! Run your Linux app with:"
echo "  ./dist/GPA-Rescue"
