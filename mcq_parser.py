"""
GPA Rescue - Offline Python MCQ Parser
Supports:
  - .docx (built-in stdlib zipfile + XML parser, optional python-docx)
  - .txt  (Standard Q&A format with Subject/Section headers & explanations)
  - .aiken / Moodle Aiken format
"""

from __future__ import annotations

import io
import re
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

LETTER_MAP = {"A": 0, "B": 1, "C": 2, "D": 3, "E": 4, "F": 5}
ACCEPTED_EXTENSIONS = {".txt", ".aiken", ".docx"}

WORD_NS = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"


def normalize_line_endings(text: str) -> str:
    if not text:
        return ""
    return text.lstrip("\ufeff").replace("\r\n", "\n").replace("\r", "\n")


def clean_subject_from_filename(filename: str) -> str:
    stem = Path(filename or "").stem
    cleaned = re.sub(r"[_-]+", " ", stem)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned or "Uploaded Quiz"


def detect_format(raw_text: str) -> str:
    text = normalize_line_endings(raw_text)
    has_custom_headers = bool(re.search(r"^\[?(subject|section)\]?\s*:", text, re.I | re.M))
    has_explanations = bool(re.search(r"^(explanation|explain)\s*:", text, re.I | re.M))
    has_delimiters = bool(re.search(r"^---$", text, re.M))
    has_aiken_answer = bool(re.search(r"^ANSWER:\s*[A-F]\s*$", text, re.I | re.M))

    if has_aiken_answer and not has_custom_headers and not has_explanations and not has_delimiters:
        return "aiken"
    return "standard"


def parse_answer_token(value: str) -> Optional[int]:
    cleaned = (value or "").strip().upper()
    letter_match = re.match(r"^([A-F])(?:[\)\.\s]|$)", cleaned)
    if letter_match and letter_match.group(1) in LETTER_MAP:
        return LETTER_MAP[letter_match.group(1)]

    num_match = re.match(r"^([1-6])(?:[\)\.\s]|$)", cleaned)
    if num_match:
        return int(num_match.group(1)) - 1
    return None


def extract_text_from_docx_bytes(data: bytes) -> str:
    """Extract paragraph text from a .docx archive without requiring external packages."""
    try:
        import docx  # type: ignore

        document = docx.Document(io.BytesIO(data))
        lines = [p.text for p in document.paragraphs]
        return normalize_line_endings("\n".join(lines))
    except Exception:
        pass

    try:
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            if "word/document.xml" not in archive.namelist():
                raise ValueError("Invalid .docx file: missing word/document.xml.")
            xml_bytes = archive.read("word/document.xml")
    except zipfile.BadZipFile as exc:
        raise ValueError("Invalid .docx file: not a readable Word document.") from exc

    root = ET.fromstring(xml_bytes)
    paragraphs: List[str] = []

    for p in root.iter(f"{WORD_NS}p"):
        parts: List[str] = []
        for elem in p.iter():
            if elem.tag == f"{WORD_NS}t" and elem.text:
                parts.append(elem.text)
            elif elem.tag == f"{WORD_NS}tab":
                parts.append("\t")
            elif elem.tag == f"{WORD_NS}br":
                parts.append("\n")
        paragraphs.append("".join(parts))

    return normalize_line_endings("\n".join(paragraphs))


def extract_text_from_file_bytes(filename: str, data: bytes) -> str:
    ext = Path(filename or "").suffix.lower()
    if ext not in ACCEPTED_EXTENSIONS:
        raise ValueError(
            f'Unsupported file type "{ext or filename}". Please upload a .docx, .txt, or .aiken file.'
        )

    if ext == ".docx":
        return extract_text_from_docx_bytes(data)

    for encoding in ("utf-8-sig", "utf-8", "cp1252", "latin-1"):
        try:
            return normalize_line_endings(data.decode(encoding))
        except UnicodeDecodeError:
            continue

    return normalize_line_endings(data.decode("utf-8", errors="replace"))


def _parse_aiken(
    raw_text: str, default_subject: str, default_section: str
) -> Tuple[List[Dict[str, Any]], List[str]]:
    lines = normalize_line_endings(raw_text).split("\n")
    questions: List[Dict[str, Any]] = []
    warnings: List[str] = []

    question_lines: List[str] = []
    options: List[str] = []

    def flush_warning(reason: str) -> None:
        nonlocal question_lines, options
        if question_lines:
            snippet = " ".join(question_lines)[:60]
            warnings.append(f'Skipped incomplete question ("{snippet}..."): {reason}')
        question_lines = []
        options = []

    for raw_line in lines:
        line = raw_line.strip()
        if not line:
            if options and question_lines:
                flush_warning('missing "ANSWER:" line before blank line')
            continue

        ans_match = re.match(r"^ANSWER\s*:\s*(.+)$", line, re.I)
        if ans_match:
            parsed_ans = parse_answer_token(ans_match.group(1))
            if not question_lines or len(options) < 2:
                flush_warning("fewer than 2 options before ANSWER line")
                continue
            if parsed_ans is None or parsed_ans >= len(options):
                warnings.append(
                    f'Question #{len(questions) + 1} has out-of-range answer "{ans_match.group(1).strip()}"; defaulted to A.'
                )
                parsed_ans = 0

            q_text = re.sub(r"^(Q\d*[:.]|\d+[\).])\s*", "", " ".join(question_lines), flags=re.I).strip()
            questions.append(
                {
                    "subject": default_subject or "Uploaded Quiz",
                    "sectionName": default_section or "General",
                    "question": q_text,
                    "options": list(options),
                    "answer": parsed_ans,
                    "explanation": "",
                    "code": "",
                }
            )
            question_lines = []
            options = []
            continue

        opt_match = re.match(r"^([A-F])[\.\)]\s+(.+)$", line, re.I)
        if opt_match and question_lines:
            options.append(opt_match.group(2).strip())
            continue

        if options:
            flush_warning('missing "ANSWER:" line')

        question_lines.append(line)

    if question_lines or options:
        flush_warning('reached end of file without "ANSWER:" line')

    return questions, warnings


def _parse_standard(
    raw_text: str, default_subject: str, override_subject: str, default_section: str
) -> Tuple[List[Dict[str, Any]], List[str]]:
    lines = normalize_line_endings(raw_text).split("\n")
    current_subject = override_subject or default_subject or "Uploaded Quiz"
    current_section = default_section or "General"

    questions: List[Dict[str, Any]] = []
    warnings: List[str] = []
    current_q: Optional[Dict[str, Any]] = None
    last_completed_q: Optional[Dict[str, Any]] = None

    def finalize_current(has_explicit_answer: bool = False) -> None:
        nonlocal current_q, last_completed_q
        if not current_q:
            return
        if current_q["question"] and len(current_q["options"]) >= 2:
            if not has_explicit_answer and not current_q.get("_answerSet"):
                warnings.append(
                    f'Question #{len(questions) + 1} ("{current_q["question"][:50]}...") had no Answer line; defaulted to A.'
                )
            if current_q["answer"] >= len(current_q["options"]):
                current_q["answer"] = 0
            current_q.pop("_answerSet", None)
            questions.append(current_q)
            last_completed_q = current_q
        elif current_q["question"]:
            warnings.append(
                f'Skipped incomplete question ("{current_q["question"][:50]}..."): fewer than 2 options.'
            )
        current_q = None

    for raw_line in lines:
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue

        if re.match(r"^\[?subject\]?\s*:", line, re.I):
            finalize_current()
            last_completed_q = None
            if not override_subject:
                val = line.split(":", 1)[1].strip()
                if val:
                    current_subject = val
            continue

        if re.match(r"^\[?section\]?\s*:", line, re.I):
            finalize_current()
            last_completed_q = None
            val = line.split(":", 1)[1].strip()
            if val:
                current_section = val
            continue

        if line in ("---", "==="):
            finalize_current()
            last_completed_q = None
            continue

        if re.match(r"^(explanation|explain)\s*:", line, re.I):
            exp_text = line.split(":", 1)[1].strip()
            if current_q is not None:
                current_q["explanation"] = exp_text
            elif last_completed_q is not None:
                last_completed_q["explanation"] = exp_text
            continue

        if current_q is not None and re.match(r"^(correct|answer|ans)(\s+answer)?\s*:", line, re.I):
            ans_raw = line.split(":", 1)[1].strip()
            ans_idx = parse_answer_token(ans_raw)
            if ans_idx is not None:
                current_q["answer"] = ans_idx
                current_q["_answerSet"] = True
            finalize_current(ans_idx is not None)
            continue

        opt_match = re.match(r"^\(?([A-F1-6])\)?[\)\.\-]\s*(.+)", line, re.I)
        if current_q is not None and opt_match and len(current_q["options"]) < 6:
            current_q["options"].append(opt_match.group(2).strip())
            continue

        if current_q is not None and len(current_q["options"]) >= 4:
            finalize_current()

        if current_q is None:
            cleaned_q = re.sub(r"^(Q\d*[:.]|\d+[\).])\s*", "", line, flags=re.I).strip()
            if not cleaned_q:
                continue
            last_completed_q = None
            current_q = {
                "subject": current_subject,
                "sectionName": current_section,
                "question": cleaned_q,
                "options": [],
                "answer": 0,
                "_answerSet": False,
                "explanation": "",
                "code": "",
            }
        elif not current_q["options"]:
            if line.startswith("```") or current_q["code"] or ";" in line or "{" in line:
                cleaned_code = re.sub(r"```[a-z]*", "", line)
                current_q["code"] = (current_q["code"] + "\n" if current_q["code"] else "") + cleaned_code
            else:
                current_q["question"] += " " + line

    finalize_current()
    return questions, warnings


def parse_mcqs(
    raw_text: str,
    fmt: str = "auto",
    override_subject: str = "",
    default_subject: str = "Uploaded Quiz",
    default_section: str = "General",
) -> Dict[str, Any]:
    text = normalize_line_endings(raw_text)
    if not text.strip():
        return {"questions": [], "warnings": ["No text content found to parse."], "detectedFormat": fmt}

    effective_fmt = detect_format(text) if fmt == "auto" else fmt.lower()
    if effective_fmt == "aiken":
        questions, warnings = _parse_aiken(text, override_subject or default_subject, default_section)
    else:
        questions, warnings = _parse_standard(text, default_subject, override_subject, default_section)
        effective_fmt = "standard"

    return {"questions": questions, "warnings": warnings, "detectedFormat": effective_fmt}
