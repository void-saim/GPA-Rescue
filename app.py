#!/usr/bin/env python3
"""
GPA Rescue - Offline Desktop Quiz App Server (Windows & Linux)
100% local execution with zero cloud dependencies (no Supabase, no Vercel).

Features:
  - Serves the interactive GPA Rescue UI on localhost
  - Parses uploaded .docx, .txt, and .aiken files offline in Python
  - Persists custom uploaded MCQs in a local JSON file (data/custom_mcqs.json)
  - Opens in a standalone app window when Chrome/Edge/Chromium is available,
    otherwise opens in the default web browser
"""

from __future__ import annotations

import argparse
import base64
import json
import os
import shutil
import socket
import subprocess
import sys
import threading
import webbrowser
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any, Dict, List
from urllib.parse import unquote, urlparse

from mcq_parser import clean_subject_from_filename, extract_text_from_file_bytes, parse_mcqs


def get_resource_root() -> Path:
    """Resolve static web files directory (supports PyInstaller frozen builds)."""
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        return Path(sys._MEIPASS)  # type: ignore[attr-defined]
    return Path(__file__).resolve().parent


def get_data_dir() -> Path:
    """Resolve writable local data directory next to the executable/script."""
    if getattr(sys, "frozen", False):
        base = Path(sys.executable).resolve().parent
    else:
        base = Path(__file__).resolve().parent
    data_dir = base / "data"
    data_dir.mkdir(parents=True, exist_ok=True)
    return data_dir


RESOURCE_ROOT = get_resource_root()
DATA_DIR = get_data_dir()
CUSTOM_MCQS_FILE = DATA_DIR / "custom_mcqs.json"
STORAGE_LOCK = threading.Lock()


def load_custom_mcqs() -> List[Dict[str, Any]]:
    with STORAGE_LOCK:
        if not CUSTOM_MCQS_FILE.exists():
            return []
        try:
            data = json.loads(CUSTOM_MCQS_FILE.read_text(encoding="utf-8"))
            return data if isinstance(data, list) else []
        except (OSError, json.JSONDecodeError):
            return []


def save_custom_mcqs(new_questions: List[Dict[str, Any]]) -> Dict[str, Any]:
    with STORAGE_LOCK:
        existing: List[Dict[str, Any]] = []
        if CUSTOM_MCQS_FILE.exists():
            try:
                loaded = json.loads(CUSTOM_MCQS_FILE.read_text(encoding="utf-8"))
                if isinstance(loaded, list):
                    existing = loaded
            except (OSError, json.JSONDecodeError):
                existing = []

        existing_keys = {
            f'{(q.get("subject") or "").strip().lower()}::{(q.get("question") or "").strip().lower()}'
            for q in existing
        }

        added: List[Dict[str, Any]] = []
        for q in new_questions:
            if not isinstance(q, dict):
                continue
            key = f'{(q.get("subject") or "").strip().lower()}::{(q.get("question") or "").strip().lower()}'
            if key and key not in existing_keys:
                existing_keys.add(key)
                added.append(q)

        combined = existing + added
        CUSTOM_MCQS_FILE.write_text(json.dumps(combined, indent=2, ensure_ascii=False), encoding="utf-8")
        return {
            "success": True,
            "count": len(added),
            "duplicatesSkipped": len(new_questions) - len(added),
            "totalCustom": len(combined),
        }


def clear_custom_subject(subject: str) -> Dict[str, Any]:
    with STORAGE_LOCK:
        if not subject or subject.lower() == "all":
            if CUSTOM_MCQS_FILE.exists():
                CUSTOM_MCQS_FILE.write_text("[]", encoding="utf-8")
            return {"success": True, "remaining": 0}

        if not CUSTOM_MCQS_FILE.exists():
            return {"success": True, "remaining": 0}

        try:
            existing = json.loads(CUSTOM_MCQS_FILE.read_text(encoding="utf-8"))
            if not isinstance(existing, list):
                existing = []
        except (OSError, json.JSONDecodeError):
            existing = []

        target = subject.strip().lower()
        remaining = [q for q in existing if (q.get("subject") or "").strip().lower() != target]
        CUSTOM_MCQS_FILE.write_text(json.dumps(remaining, indent=2, ensure_ascii=False), encoding="utf-8")
        return {"success": True, "remaining": len(remaining)}


class GpaRescueHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, directory=str(RESOURCE_ROOT), **kwargs)

    def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
        # Keep console output clean for desktop users
        return

    def _send_json(self, payload: Dict[str, Any], status: int = HTTPStatus.OK) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self) -> Dict[str, Any]:
        length_header = self.headers.get("Content-Length", "0")
        try:
            length = int(length_header)
        except ValueError:
            raise ValueError("Invalid Content-Length header.")
        if length > 50 * 1024 * 1024:
            raise ValueError("File exceeds maximum allowed size (50 MB).")
        raw = self.rfile.read(length) if length > 0 else b"{}"
        return json.loads(raw.decode("utf-8"))

    def do_GET(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)
        if parsed.path == "/api/health":
            self._send_json(
                {
                    "status": "ok",
                    "mode": "offline-python",
                    "dataFile": str(CUSTOM_MCQS_FILE),
                    "customCount": len(load_custom_mcqs()),
                }
            )
            return

        if parsed.path == "/api/custom-questions":
            questions = load_custom_mcqs()
            self._send_json({"questions": questions, "count": len(questions)})
            return

        super().do_GET()

    def do_POST(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)

        try:
            if parsed.path == "/api/parse-file":
                body = self._read_json_body()
                filename = str(body.get("filename") or "uploaded.txt")
                content_b64 = body.get("contentBase64") or ""
                fmt = str(body.get("format") or "auto")
                override_subject = str(body.get("overrideSubject") or "").strip()

                if not content_b64:
                    self._send_json({"error": "No file content received."}, HTTPStatus.BAD_REQUEST)
                    return

                file_bytes = base64.b64decode(content_b64)
                raw_text = extract_text_from_file_bytes(filename, file_bytes)
                default_subject = clean_subject_from_filename(filename)

                result = parse_mcqs(
                    raw_text,
                    fmt=fmt,
                    override_subject=override_subject,
                    default_subject=default_subject,
                    default_section="Uploaded",
                )
                result["rawText"] = raw_text
                result["suggestedSubject"] = default_subject
                self._send_json(result)
                return

            if parsed.path == "/api/save-questions":
                body = self._read_json_body()
                questions = body.get("questions")
                if not isinstance(questions, list):
                    self._send_json({"error": "Expected 'questions' list."}, HTTPStatus.BAD_REQUEST)
                    return
                res = save_custom_mcqs(questions)
                self._send_json(res)
                return

            if parsed.path == "/api/clear-subject":
                body = self._read_json_body()
                subject = str(body.get("subject") or "All")
                res = clear_custom_subject(subject)
                self._send_json(res)
                return

        except ValueError as exc:
            self._send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)
            return
        except Exception as exc:
            self._send_json({"error": f"Server error: {exc}"}, HTTPStatus.INTERNAL_SERVER_ERROR)
            return

        self._send_json({"error": "Endpoint not found."}, HTTPStatus.NOT_FOUND)

    def do_DELETE(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/subjects/"):
            subject = unquote(parsed.path.removeprefix("/api/subjects/"))
            self._send_json(clear_custom_subject(subject))
            return
        self._send_json({"error": "Endpoint not found."}, HTTPStatus.NOT_FOUND)


def find_free_port(preferred: int = 8765) -> int:
    for port in (preferred, *range(preferred + 1, preferred + 50), 0):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            try:
                sock.bind(("127.0.0.1", port))
                return sock.getsockname()[1]
            except OSError:
                continue
    return preferred


def open_app_window(url: str) -> None:
    """Open URL in a clean standalone app window if Chrome/Edge/Chromium exists."""
    candidates: List[str] = []
    if sys.platform.startswith("win"):
        candidates = [
            "msedge",
            "chrome",
            os.path.expandvars(r"%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"),
            os.path.expandvars(r"%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"),
            os.path.expandvars(r"%ProgramFiles%\Google\Chrome\Application\chrome.exe"),
            os.path.expandvars(r"%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"),
        ]
    else:
        candidates = ["google-chrome", "chromium", "chromium-browser", "brave-browser", "microsoft-edge"]

    for browser in candidates:
        exe = browser if os.path.isfile(browser) else shutil.which(browser)
        if exe:
            try:
                subprocess.Popen(
                    [exe, f"--app={url}", "--window-size=1280,820"],
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
                return
            except OSError:
                continue

    webbrowser.open(url, new=1)


def main() -> None:
    parser = argparse.ArgumentParser(description="GPA Rescue - Offline Quiz & MCQ Generator")
    parser.add_argument("--port", type=int, default=8765, help="Preferred localhost port (default: 8765)")
    parser.add_argument("--no-browser", action="store_true", help="Start server without opening a browser window")
    args = parser.parse_args()

    port = find_free_port(args.port)
    url = f"http://127.0.0.1:{port}/index.html"

    server = ThreadingHTTPServer(("127.0.0.1", port), GpaRescueHandler)

    print("=" * 56)
    print("  GPA Rescue - Offline Desktop Quiz App")
    print("=" * 56)
    print(f"  Running locally at : {url}")
    print(f"  Local data storage : {CUSTOM_MCQS_FILE}")
    print("  Press Ctrl+C to stop the app.")
    print("=" * 56)

    if not args.no_browser:
        threading.Timer(0.6, open_app_window, args=[url]).start()

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down GPA Rescue...")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
