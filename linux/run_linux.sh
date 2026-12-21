#!/usr/bin/env bash
set -euo pipefail

# Always run relative to the repository root
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
cd "${ROOT_DIR}"

if command -v python3 >/dev/null 2>&1; then
  PYTHON_BIN="python3"
elif command -v python >/dev/null 2>&1; then
  PYTHON_BIN="python"
else
  echo "Error: Python 3 is not installed."
  echo "Install it on Ubuntu/Debian with: sudo apt install python3 python3-venv"
  exit 1
fi

# Use virtual environment if available, otherwise run directly with system Python
if [ -x "${ROOT_DIR}/.venv/bin/python" ]; then
  RUNNER="${ROOT_DIR}/.venv/bin/python"
else
  RUNNER="${PYTHON_BIN}"
fi

echo "Starting GPA Rescue (Linux Offline App)..."
exec "${RUNNER}" "${ROOT_DIR}/app.py" "$@"
