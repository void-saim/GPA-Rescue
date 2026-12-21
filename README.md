# GPA Rescue — Offline Desktop Quiz & MCQ Generator (Windows & Linux)

GPA Rescue is a **100% offline, local Python desktop quiz application** built for students. Upload your own MCQs from **`.docx`**, **`.txt`**, or **Aiken (`.aiken` / `.txt`)** files and generate an interactive quiz immediately — **no Supabase, no Vercel, no internet, and no cloud accounts required.**

---

## Features

- **100% Offline Python App**: Runs locally on `127.0.0.1` via Python's built-in server and opens in a standalone app window (Chrome/Edge/Chromium `--app` mode) or your default browser.
- **Upload & Generate MCQs (Students)**: Click **`📤 Upload MCQs`** in the top bar to drag & drop or paste questions in:
  - **`.docx`** (Microsoft Word — parsed natively offline in Python with zero external libraries required)
  - **`.txt`** (Standard Q&A with optional `[Subject]:`, `[Section]:`, `Correct:`, `Explanation:`, and `---` separators)
  - **Aiken Format (`.aiken` / `.txt`)** (Moodle Aiken format with `A.`/`A)` options and `ANSWER: X`)
- **Practice & Exam Modes**: Instant feedback + explanations in Practice Mode, or a countdown timer in Exam Mode.
- **Question Matrix, Bookmarks & Shuffling**: Questions and answer options are shuffled automatically.
- **Results & Printable Certificate**: Topic-wise accuracy breakdown and printable completion certificate.
- **Local Persistence**: Uploaded quizzes are automatically saved to `data/custom_mcqs.json` next to the app so they remain available across restarts.
- **Separate Windows & Linux Scripts**: Dedicated launchers and optional PyInstaller builders for both operating systems.

---

## Project Structure

```text
GPA-Rescue/
├── app.py                   # Offline Python server & desktop app launcher
├── mcq_parser.py            # Offline Python parser (.docx, .txt, Aiken)
├── requirements.txt         # Optional dependencies (python-docx)
├── linux/
│   ├── run_linux.sh         # One-command Linux launcher
│   └── build_linux.sh       # Build standalone Linux binary (dist/GPA-Rescue)
├── windows/
│   ├── run_windows.bat      # Double-click Windows launcher
│   └── build_windows.bat    # Build standalone Windows app (dist\GPA-Rescue.exe)
├── index.html               # Student Quiz Portal + Upload MCQs Modal
├── admin.html               # Local Question Manager (Ctrl + Shift + A, default passkey: admin123)
├── js/
│   ├── app.js               # Quiz engine & student upload flow
│   ├── parser.js            # Shared parser (calls local Python API for .docx)
│   ├── supabase-config.js   # Offline local persistence client (data/custom_mcqs.json)
│   ├── mcqs.js              # Bundled default question bank
│   └── audio.js             # Sound effects
├── css/style.css            # Dark glassmorphic UI styles
├── assets/                  # Logos & icons
└── sample_questions.txt     # Ready-to-test sample MCQ file
```

---

## Requirements

- **Python 3.9+** (zero external packages are strictly required to run — `.docx` parsing works out of the box using Python's standard library!).
- Optional: `pip install -r requirements.txt` installs `python-docx` for enhanced `.docx` reading, and `pyinstaller` is installed automatically by the build scripts if you want a standalone executable.

---

## Linux Installation & Usage

### 1. Clone the Repository
```bash
git clone https://github.com/void-saim/GPA-Rescue.git
cd GPA-Rescue
```

### 2. Install Python (if not already installed)
```bash
# Ubuntu / Debian
sudo apt update && sudo apt install -y python3 python3-venv

# Fedora
sudo dnf install -y python3

# Arch Linux
sudo pacman -S python
```

### 3. Run the App
```bash
chmod +x linux/run_linux.sh
./linux/run_linux.sh
```
The app starts on `http://127.0.0.1:8765` (or the next free port) and opens automatically in a clean window. Press `Ctrl+C` in the terminal to stop it.

### 4. Optional: Build a Standalone Linux Binary
```bash
chmod +x linux/build_linux.sh
./linux/build_linux.sh
./dist/GPA-Rescue
```

---

## Windows Installation & Usage

### 1. Clone or Download the Repository
```bat
git clone https://github.com/void-saim/GPA-Rescue.git
cd GPA-Rescue
```
*(Or click **Code → Download ZIP** on GitHub and extract it.)*

### 2. Install Python (if not already installed)
Download Python 3 from [python.org/downloads](https://www.python.org/downloads/) and make sure to check **"Add Python to PATH"** during installation.

### 3. Run the App
Double-click **`windows\run_windows.bat`** (or run it from Command Prompt / PowerShell):
```bat
windows\run_windows.bat
```
The app launches locally and opens in an Edge/Chrome app window (or your default browser). Close the terminal window (or press `Ctrl+C`) to stop it.

### 4. Optional: Build a Standalone Windows Executable (`.exe`)
Double-click **`windows\build_windows.bat`** or run:
```bat
windows\build_windows.bat
```
Once finished, your standalone app will be ready at:
```text
dist\GPA-Rescue.exe
```

---

## How to Use (Generate a Quiz from Your Files)

1. Launch GPA Rescue using `linux/run_linux.sh` or `windows\run_windows.bat`.
2. Click **`📤 Upload MCQs`** in the top header bar.
3. Optionally enter a **Quiz / Subject Name** (if left blank, it auto-fills from the filename, e.g. `Midterm_Review.docx` → `Midterm Review`).
4. Choose **Input Format**:
   - `Auto-detect (TXT / Aiken)` *(default)*
   - `Aiken Format (Moodle)`
   - `Standard TXT Q&A`
5. Drag & drop a **`.docx`**, **`.txt`**, or **`.aiken`** file (or paste text directly).
6. Click **`🔍 Parse & Preview`** to review the detected questions and any warnings.
7. Click **`🚀 Generate & Start Quiz`** — your quiz is saved locally to `data/custom_mcqs.json` and launches immediately!

> You can also test right away by uploading the included [`sample_questions.txt`](sample_questions.txt).

### Supported CLI Options
```bash
python3 app.py --port 9000       # Use a preferred localhost port
python3 app.py --no-browser      # Start server without auto-opening a window
```

---

## Supported MCQ Formats

### 1. Aiken Format (`.aiken` or `.txt`)
```text
Which protocol is used for secure web browsing?
A. HTTP
B. HTTPS
C. FTP
D. SMTP
ANSWER: B

What is 5 * 5?
A) 10
B) 20
C) 25
ANSWER: C
```

### 2. Standard TXT / DOCX Format (`.txt` or `.docx`)
```text
[Subject]: Python Programming
[Section]: Fundamentals

Q: What is the file extension for Python files?
A) .python
B) .pt
C) .py
D) .pyt
Correct: C
Explanation: Python source files use the .py extension.
---
```

Notes:
- Accepts options `A.` / `A)` / `(A)` / `A -` (up to 6 options: `A`–`F` or `1`–`6`).
- Accepts answer labels `ANSWER:`, `Answer:`, `Correct:`, `Correct Answer:`, `ANS:`.
- `Explanation:` works either **before** or **after** the answer line.
- For `.docx` files, write questions in plain paragraphs using either Aiken or Standard TXT format above.

---

## Local Data & Privacy

- All uploaded questions are stored strictly on your machine in **`data/custom_mcqs.json`**.
- Quiz answers, bookmarks, and mode preferences are stored in your browser's local storage.
- No external database, analytics, or cloud hosting is used.
- To reset custom uploaded questions, delete `data/custom_mcqs.json` or use **Clear Subject** in the local manager (`admin.html`, shortcut `Ctrl + Shift + A`, default passkey `admin123`).
