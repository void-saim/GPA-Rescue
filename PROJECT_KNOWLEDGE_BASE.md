# 📚 GPA Rescue & Associated Projects - Comprehensive Master Knowledge Base

> **IMPORTANT FOR AI ASSISTANTS / FUTURE AGENT SESSIONS:**  
> Read this document first upon starting a session to gain instant context on the codebase architecture, database schemas, parsed question banks, deployment configurations, and history of user updates.

---

## 1. Executive Summary & Active Projects Overview

### 1.1 `GPA Rescue` (Main Quiz Portal)
- **Folder Path**: `/home/saim/Desktop/cpp_quiz_app/`
- **GitHub Repository**: `https://github.com/void-saim/GPA-Rescue.git`
- **Live Deployment**: Hosted on Vercel / GitHub Pages (auto-deploys from `main` branch).
- **Primary Subjects**:
  1. **Generative AI** (**1,098 MCQs**)
  2. **Computational Stats** (**500 MCQs**)
  - **Total Question Bank**: **1,598 MCQs**
- **Architecture**: Plain Vanilla HTML5, CSS3 (Glassmorphism Dark UI), Modern JavaScript (ES6 Modules/Classes), zero external framework dependencies for runtime speed.
- **Data Persistence**: Offline-First Local Storage (`js/mcqs.js`) paired with optional Supabase Cloud Sync (`js/supabase-config.js`).

### 1.2 `TXT to mcqs.js Converter` (Standalone Utility App)
- **Folder Path**: `/home/saim/Desktop/txt_to_mcqs_converter/`
- **Local Server**: Running at `http://localhost:8085` (`npx serve -p 8085 /home/saim/Desktop/txt_to_mcqs_converter`).
- **Purpose**: Ultra-fast utility tool to convert raw `.txt` question files (containing 1,000+ MCQs) into formatted `mcqs.js` files with 0ms DOM virtualization.

---

## 2. Directory Structure & File Maps

### 2.1 Main Application (`/home/saim/Desktop/cpp_quiz_app/`)
```
cpp_quiz_app/
├── index.html              # Main Quiz Student Portal Interface
├── admin.html              # Admin Portal (bulk upload, parsing preview, Supabase config)
├── PROJECT_KNOWLEDGE_BASE.md # Memory & Architecture documentation
├── css/
│   └── style.css           # Glassmorphism dark theme CSS, mobile responsive rules, animations
├── js/
│   ├── app.js              # UniversalQuizApp core state, timer, navigation matrix, score engine
│   ├── admin.js            # AdminPortal parsing, drag-and-drop TXT reader, export engine
│   ├── mcqs.js             # Central Question Bank Array (1098 Generative AI MCQs)
│   ├── supabase-config.js  # QuizDataManager (Supabase client, LocalStorage fallback, batching)
│   └── audio.js            # Web Audio API sound effects (correct/incorrect clicks)
└── assets/
    └── gpa_rescue_logo.jpeg # App logo branding asset
```

### 2.2 Converter Utility (`/home/saim/Desktop/txt_to_mcqs_converter/`)
```
txt_to_mcqs_converter/
├── index.html              # Standalone Converter UI Layout
├── css/
│   └── style.css           # Modern Dark Glassmorphic Styling
├── js/
│   └── converter.js        # High-speed TXT parsing engine & Blob downloader
└── mcqs.js                 # Exported dataset mirror
```

---

## 3. Database Schema & Data Models

### 3.1 Question Object Structure (`mcqsData` array in `js/mcqs.js`)
```javascript
{
  "id": 1,
  "subject": "Generative AI",
  "sectionId": 1,
  "sectionName": "AI Foundations & Rationality",
  "question": "A university develops an AI invigilator that detects suspicious behavior during online exams using camera feeds. Which AI capability is primarily responsible?",
  "options": [
    "Natural Language Processing",
    "Computer Vision",
    "Knowledge Representation",
    "Planning"
  ],
  "answer": 1, // 0-indexed integer corresponding to options array (0=A, 1=B, 2=C, 3=D)
  "explanation": "Computer Vision is responsible for analyzing and processing visual information from camera feeds."
}
```

### 3.2 Supabase Table Definition (`questions`)
- **Table Name**: `questions`
- **Columns**:
  - `id`: `int8` (Primary Key, Auto-increment)
  - `subject`: `text` (Default: `'Generative AI'`)
  - `section`: `text` (Default: `'General'`)
  - `question`: `text`
  - `code`: `text` (Optional code snippet block)
  - `options`: `jsonb` or `text[]` (Array of 4 string options)
  - `correct_index`: `int4` (0=A, 1=B, 2=C, 3=D)
  - `explanation`: `text`

### 3.3 Supabase Connection Config & Credentials
- **Supabase URL**: `https://qpxfaqkvdwxzuyazsnnl.supabase.co`
- **Anon Publishable Key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFweGZhcWt2ZHd4enV5YXpzbm5sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU5MDAwNzYsImV4cCI6MjEwMTQ3NjA3Nn0.ie2GzwkjDIx4tG7cTY2pS1sd_vjZy6SBFjqRNxJHQ9A`
- **LocalStorage Storage Keys**:
  - `quiz_selected_subject`: Currently active subject (e.g. `'Generative AI'`)
  - `quiz_answers_Generative AI`: User's saved answers map `{ questionId: selectedIndex }`
  - `quiz_bookmarks_Generative AI`: User's bookmarked question IDs
  - `universal_mcqs`: Custom user-added MCQs local backup
  - `admin_passkey`: Passkey for Admin Panel authentication (Default: `'admin123'`)

---

## 4. Parser Specifications & Text Format Rules

The system includes a **Universal Parsing Engine** (`js/admin.js` and `txt_to_mcqs_converter/js/converter.js`) supporting standard TXT multiple-choice formats:

```text
A university develops an AI invigilator that detects suspicious behavior during online exams using camera feeds. Which AI capability is primarily responsible?
A. Natural Language Processing
B. Computer Vision
C. Knowledge Representation
D. Planning
ANSWER: B
EXPLANATION: Computer Vision analyzes visual content.
---
```

### Parser Rules:
1. **Option Identifiers**: Accepts `A.`, `A)`, `(A)`, `A -`
2. **Answer Identifiers**: Accepts `ANSWER: B`, `Answer: B`, `Correct: B`, `ANS: B`, `Ans: 2`
3. **Section Auto-Categorization**: Dynamically assigns sections based on keywords (`prompt`, `llm`, `turing`, `generative`, `token`, `diffusion`, etc.).

---

## 5. Major Task History & Resolution Log

| Milestone / Request | Resolution Details |
| :--- | :--- |
| **Supabase Initial Setup** | Configured `QuizDataManager` in `js/supabase-config.js` with batch insert logic (50 items/chunk) to handle cloud payloads without HTTP errors. |
| **1098 MCQ Bank Ingestion** | Ingested, cleaned, and normalized 1,098 Generative AI MCQs into `js/mcqs.js`. |
| **Admin Panel Performance Fix** | Fixed DOM freeze caused by rendering 1,000+ cards simultaneously. Implemented preview virtualization (showing first 24 cards + total stats count). |
| **Direct JS Exporter** | Added `💾 Export mcqs.js Directly` button in admin panel and standalone converter for 0ms file creation. |
| **Fix "Loading subjects..." Freeze** | Fixed `ReferenceError: RAW_KEY is not defined` in `js/supabase-config.js` top-level variables. |
| **Git Deployment Sync** | Automated staging (`git add`), committing (`git commit`), and pushing (`git push origin main`) to update live production on Vercel. |
| **Computational Stats Subject Ingestion** | Ingested and parsed 500 Computational Stats MCQs across 7 topic sections, merging with Generative AI for a total of 1,598 MCQs in `js/mcqs.js`. |
| **Exclusive Generative AI Mode** | Filtered dataset to exclusively serve Generative AI and default to it across all app fallbacks. |

---

## 6. Resumption Guidelines for Future AI Assistants

If starting a new session or after system updates:
1. **Verify Local Dataset**:
   Run `node -e "console.log(require('./js/mcqs.js').length)"` inside `/home/saim/Desktop/cpp_quiz_app`. It should return **`1098`**.
2. **Test App Execution**:
   Run `npx serve .` inside `/home/saim/Desktop/cpp_quiz_app` to launch local web server.
3. **Deployment**:
   Always run `git status` before finishing a task. If modifications are made to `js/mcqs.js`, `js/app.js`, or `index.html`, execute:
   ```bash
   git add .
   git commit -m "Describe updates"
   git push origin main
   ```
4. **Offline Resilience**:
   Ensure `js/mcqs.js` remains standalone and independent of external server connections so mobile users can take exams offline.
