/**
 * GPA Rescue - Universal MCQ Parser & Document Reader
 * Supports: .docx (via Mammoth.js), .txt (Standard Q&A), and Aiken format (.aiken / .txt)
 */

(function (global) {
  'use strict';

  const LETTER_MAP = { A: 0, B: 1, C: 2, D: 3, E: 4, F: 5 };
  const ACCEPTED_EXTENSIONS = ['.txt', '.aiken', '.docx'];

  function normalizeLineEndings(text) {
    return (text || '')
      .replace(/^\uFEFF/, '') // Strip UTF-8 BOM
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n');
  }

  function cleanSubjectFromFilename(filename) {
    if (!filename) return 'Uploaded Quiz';
    return filename
      .replace(/\.(docx|txt|aiken)$/i, '')
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() || 'Uploaded Quiz';
  }

  function getFileExtension(filename) {
    const idx = (filename || '').lastIndexOf('.');
    return idx >= 0 ? filename.substring(idx).toLowerCase() : '';
  }

  /**
   * Detect whether text looks like Moodle Aiken format.
   * Aiken format: question line, options like "A. text" or "A) text", then "ANSWER: X".
   */
  function detectFormat(rawText) {
    const text = normalizeLineEndings(rawText);
    const hasCustomHeaders = /^\[?(subject|section)\]?\s*:/im.test(text);
    const hasExplanations = /^explain(ation)?\s*:/im.test(text);
    const hasDelimiters = /^---$/m.test(text);
    const hasAikenAnswer = /^ANSWER:\s*[A-F]\s*$/im.test(text);

    if (hasAikenAnswer && !hasCustomHeaders && !hasExplanations && !hasDelimiters) {
      return 'aiken';
    }
    return 'auto';
  }

  function parseAnswerToken(val) {
    const cleaned = (val || '').trim().toUpperCase();
    // Match leading letter A-F (e.g. "B", "B)", "B.")
    const letterMatch = cleaned.match(/^([A-F])(?:[\)\.\s]|$)/);
    if (letterMatch && LETTER_MAP[letterMatch[1]] !== undefined) {
      return LETTER_MAP[letterMatch[1]];
    }
    // Match numeric 1-6
    const numMatch = cleaned.match(/^([1-6])(?:[\)\.\s]|$)/);
    if (numMatch) {
      return parseInt(numMatch[1], 10) - 1;
    }
    return null;
  }

  /**
   * Parse Moodle Aiken format strictly:
   * Question text (1+ lines)
   * A. Option 1 (also accepts A) Option 1)
   * B. Option 2
   * C. Option 3
   * D. Option 4
   * ANSWER: B
   */
  function parseAiken(rawText, defaultSubject, defaultSection) {
    const lines = normalizeLineEndings(rawText).split('\n');
    const questions = [];
    const warnings = [];

    let questionLines = [];
    let options = [];

    const flushWarning = (reason) => {
      if (questionLines.length > 0) {
        const snippet = questionLines.join(' ').slice(0, 60);
        warnings.push(`Skipped incomplete question ("${snippet}..."): ${reason}`);
      }
      questionLines = [];
      options = [];
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      if (!line) {
        // Blank line between questions resets only if we have no options yet or nothing started
        if (options.length > 0 && questionLines.length > 0) {
          flushWarning('missing "ANSWER:" line before blank line');
        }
        continue;
      }

      // Aiken ANSWER line: ANSWER: X
      const ansMatch = line.match(/^ANSWER\s*:\s*(.+)$/i);
      if (ansMatch) {
        const parsedAns = parseAnswerToken(ansMatch[1]);
        if (questionLines.length === 0 || options.length < 2) {
          flushWarning('fewer than 2 options before ANSWER line');
          continue;
        }
        if (parsedAns === null || parsedAns >= options.length) {
          warnings.push(
            `Question #${questions.length + 1} has out-of-range answer "${ansMatch[1].trim()}"; defaulted to A.`
          );
        }

        questions.push({
          subject: defaultSubject || 'Uploaded Quiz',
          sectionName: defaultSection || 'General',
          question: questionLines.join(' ').replace(/^(Q\d*[:.]|\d+[\).])\s*/i, '').trim(),
          options: [...options],
          answer: (parsedAns !== null && parsedAns < options.length) ? parsedAns : 0,
          explanation: '',
          code: ''
        });

        questionLines = [];
        options = [];
        continue;
      }

      // Aiken option line: A. text  or  A) text
      const optMatch = line.match(/^([A-F])[\.\)]\s+(.+)$/i);
      if (optMatch && questionLines.length > 0) {
        options.push(optMatch[2].trim());
        continue;
      }

      // If options already started and we hit a non-option line without ANSWER, flush previous
      if (options.length > 0) {
        flushWarning('missing "ANSWER:" line');
      }

      questionLines.push(line);
    }

    if (questionLines.length > 0 || options.length > 0) {
      flushWarning('reached end of file without "ANSWER:" line');
    }

    return { questions, warnings, detectedFormat: 'aiken' };
  }

  /**
   * Parse Standard TXT / Flexible Q&A (also gracefully handles Aiken blocks).
   */
  function parseStandard(rawText, defaultSubject, overrideSubject, defaultSection) {
    const lines = normalizeLineEndings(rawText).split('\n');
    let currentSubject = overrideSubject || defaultSubject || 'Uploaded Quiz';
    let currentSection = defaultSection || 'General';

    const questions = [];
    const warnings = [];
    let currentQ = null;
    let lastCompletedQ = null;

    const finalizeCurrent = (hasExplicitAnswer = false) => {
      if (!currentQ) return;
      if (currentQ.question && currentQ.options.length >= 2) {
        if (!hasExplicitAnswer && !currentQ._answerSet) {
          warnings.push(
            `Question #${questions.length + 1} ("${currentQ.question.slice(0, 50)}...") had no Answer line; defaulted to A.`
          );
        }
        if (currentQ.answer >= currentQ.options.length) {
          currentQ.answer = 0;
        }
        delete currentQ._answerSet;
        questions.push(currentQ);
        lastCompletedQ = currentQ;
      } else if (currentQ.question) {
        warnings.push(
          `Skipped incomplete question ("${currentQ.question.slice(0, 50)}..."): fewer than 2 options.`
        );
      }
      currentQ = null;
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      if (!line || line.startsWith('#')) continue;

      // Subject header: [Subject]: ... or Subject: ...
      if (/^\[?subject\]?\s*:/i.test(line)) {
        finalizeCurrent();
        lastCompletedQ = null;
        if (!overrideSubject) {
          const val = line.substring(line.indexOf(':') + 1).trim();
          if (val) currentSubject = val;
        }
        continue;
      }

      // Section header: [Section]: ... or Section: ...
      if (/^\[?section\]?\s*:/i.test(line)) {
        finalizeCurrent();
        lastCompletedQ = null;
        const val = line.substring(line.indexOf(':') + 1).trim();
        if (val) currentSection = val;
        continue;
      }

      // Delimiter between questions
      if (line === '---' || line === '===') {
        finalizeCurrent();
        lastCompletedQ = null;
        continue;
      }

      // Explanation line (can appear before OR after Answer line!)
      if (/^(explanation|explain)\s*:/i.test(line)) {
        const expText = line.substring(line.indexOf(':') + 1).trim();
        if (currentQ) {
          currentQ.explanation = expText;
        } else if (lastCompletedQ) {
          lastCompletedQ.explanation = expText;
        }
        continue;
      }

      // Answer line: ANSWER: A, Answer: B, Correct: C, Correct Answer: D, ANS: 2
      if (currentQ && /^(correct|answer|ans)(\s+answer)?\s*:/i.test(line)) {
        const ansRaw = line.substring(line.indexOf(':') + 1).trim();
        const ansIdx = parseAnswerToken(ansRaw);
        if (ansIdx !== null) {
          currentQ.answer = ansIdx;
          currentQ._answerSet = true;
        }
        finalizeCurrent(ansIdx !== null);
        continue;
      }

      // Option line: A. Option, A) Option, (A) Option, A - Option
      const optMatch = line.match(/^\(?([A-F1-6])\)?[\)\.\-]\s*(.+)/i);
      if (currentQ && optMatch && currentQ.options.length < 6) {
        currentQ.options.push(optMatch[2].trim());
        continue;
      }

      // If current question already has 4+ options and a new non-option line arrives, finalize it
      if (currentQ && currentQ.options.length >= 4) {
        finalizeCurrent();
      }

      // Start new question or append continuation
      if (!currentQ) {
        const cleanedQ = line.replace(/^(Q\d*[:.]|\d+[\).])\s*/i, '').trim();
        if (!cleanedQ) continue;
        lastCompletedQ = null;
        currentQ = {
          subject: currentSubject,
          sectionName: currentSection,
          question: cleanedQ,
          options: [],
          answer: 0,
          _answerSet: false,
          explanation: '',
          code: ''
        };
      } else if (currentQ.options.length === 0) {
        if (line.startsWith('```') || currentQ.code || line.includes(';') || line.includes('{')) {
          currentQ.code = (currentQ.code ? currentQ.code + '\n' : '') + line.replace(/```[a-z]*/g, '');
        } else {
          currentQ.question += ' ' + line;
        }
      }
    }

    finalizeCurrent();

    return { questions, warnings, detectedFormat: 'standard' };
  }

  /**
   * Main parse entry point.
   * @param {string} rawText
   * @param {object} options
   * @param {string} [options.format='auto'] - 'auto' | 'aiken' | 'standard'
   * @param {string} [options.overrideSubject='']
   * @param {string} [options.defaultSubject='Uploaded Quiz']
   * @param {string} [options.defaultSection='General']
   * @returns {{ questions: Array, warnings: Array, detectedFormat: string }}
   */
  function parse(rawText, options = {}) {
    const format = (options.format || 'auto').toLowerCase();
    const overrideSubject = (options.overrideSubject || '').trim();
    const defaultSubject = (options.defaultSubject || 'Uploaded Quiz').trim();
    const defaultSection = (options.defaultSection || 'General').trim();
    const text = normalizeLineEndings(rawText);

    if (!text.trim()) {
      return { questions: [], warnings: ['No text content found to parse.'], detectedFormat: format };
    }

    const effectiveFormat = format === 'auto' ? detectFormat(text) : format;

    if (effectiveFormat === 'aiken') {
      return parseAiken(text, overrideSubject || defaultSubject, defaultSection);
    }

    return parseStandard(text, defaultSubject, overrideSubject, defaultSection);
  }

  async function fileToBase64(file) {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }

  /**
   * Extract raw plain text from a File (.txt, .aiken, or .docx).
   * When running inside the offline Python app (app.py), sends the file to
   * /api/parse-file so .docx/.txt/.aiken are decoded 100% offline in Python.
   * @param {File} file
   * @returns {Promise<string>}
   */
  async function extractTextFromFile(file) {
    if (!file) throw new Error('No file selected.');
    const ext = getFileExtension(file.name);

    if (!ACCEPTED_EXTENSIONS.includes(ext)) {
      throw new Error(`Unsupported file type "${ext || file.name}". Please upload a .docx, .txt, or .aiken file.`);
    }

    // Prefer local Python backend when available (100% offline .docx support)
    if (typeof global.location !== 'undefined' && global.location.protocol.startsWith('http')) {
      try {
        const contentBase64 = await fileToBase64(file);
        const resp = await fetch('/api/parse-file', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: file.name,
            contentBase64,
            format: 'auto'
          })
        });
        if (resp.ok) {
          const data = await resp.json();
          if (typeof data.rawText === 'string') {
            return normalizeLineEndings(data.rawText);
          }
        } else if (ext === '.docx') {
          const errData = await resp.json().catch(() => ({}));
          throw new Error(errData.error || 'Failed to parse .docx file on local Python server.');
        }
      } catch (err) {
        if (ext === '.docx') throw err;
        // For .txt / .aiken fall through to FileReader
      }
    }

    if (ext === '.docx') {
      if (typeof global.mammoth !== 'undefined' && typeof global.mammoth.extractRawText === 'function') {
        const arrayBuffer = await file.arrayBuffer();
        const result = await global.mammoth.extractRawText({ arrayBuffer });
        return normalizeLineEndings(result.value || '');
      }
      throw new Error('To read .docx files offline, please launch GPA Rescue using the Python app (run_linux.sh / run_windows.bat).');
    }

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(normalizeLineEndings(e.target.result || ''));
      reader.onerror = () => reject(new Error('Failed to read the selected file.'));
      reader.readAsText(file);
    });
  }

  global.MCQParser = {
    parse,
    extractTextFromFile,
    detectFormat,
    cleanSubjectFromFilename,
    getFileExtension,
    ACCEPTED_EXTENSIONS,
    LETTER_MAP
  };
})(typeof window !== 'undefined' ? window : globalThis);
