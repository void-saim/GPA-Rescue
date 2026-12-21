// Universal Multi-Subject Quiz Master App Logic

class UniversalQuizApp {
  constructor() {
    this.mcqs = [];
    this.filteredMcqs = [];
    this.currentIndex = 0;
    this.selectedSubject = localStorage.getItem('quiz_selected_subject') || 'Generative AI';
    
    // User state
    this.userAnswers = {}; // { questionId: selectedOptionIndex }
    this.bookmarks = new Set();
    this.mode = 'practice'; // 'practice' or 'exam'
    this.currentSection = 'all'; // 'all', section title, or 'bookmarked'
    
    // Exam Timer (60 minutes)
    this.timerSeconds = 60 * 60;
    this.timerInterval = null;
    this.isExamSubmitted = false;
    this.studentParsedMcqs = [];
    this.studentUploadFilename = '';

    this.initLocalStorage();
  }

  initLocalStorage() {
    try {
      const savedAnswers = localStorage.getItem('quiz_answers_' + this.selectedSubject);
      if (savedAnswers) this.userAnswers = JSON.parse(savedAnswers);

      const savedBookmarks = localStorage.getItem('quiz_bookmarks_' + this.selectedSubject);
      if (savedBookmarks) this.bookmarks = new Set(JSON.parse(savedBookmarks));

      const savedMode = localStorage.getItem('quiz_mode');
      if (savedMode) this.mode = savedMode;
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
  }

  saveState() {
    try {
      localStorage.setItem('quiz_answers_' + this.selectedSubject, JSON.stringify(this.userAnswers));
      localStorage.setItem('quiz_bookmarks_' + this.selectedSubject, JSON.stringify([...this.bookmarks]));
      localStorage.setItem('quiz_mode', this.mode);
    } catch (e) {
      console.warn('LocalStorage save error:', e);
    }
  }

  async init() {
    await this.populateSubjectDropdown();
    await this.loadQuestionsForSubject(this.selectedSubject);
    this.renderHeader();
    this.renderSectionChips();
    this.filterQuestions('all');
    this.setupEventListeners();
    this.renderCurrentQuestion();
    this.renderNavGrid();
  }

  async populateSubjectDropdown() {
    const selector = document.getElementById('subject-selector');
    if (!selector) return;

    const subjects = await window.quizDataManager.getSubjects();

    if (subjects.length === 0) {
      selector.innerHTML = `<option value="">No Subjects Uploaded Yet</option>`;
      this.selectedSubject = '';
      this.mcqs = [];
      this.filteredMcqs = [];
      return;
    }

    // Set default selected subject if not set or invalid
    if (!this.selectedSubject || !subjects.includes(this.selectedSubject)) {
      this.selectedSubject = subjects[0];
      localStorage.setItem('quiz_selected_subject', this.selectedSubject);
    }

    selector.innerHTML = subjects.map(s => `
      <option value="${this.escapeHtml(s)}" ${this.selectedSubject === s ? 'selected' : ''}>${this.escapeHtml(s)}</option>
    `).join('');

    selector.onchange = async (e) => {
      this.selectedSubject = e.target.value;
      localStorage.setItem('quiz_selected_subject', this.selectedSubject);
      this.userAnswers = {};
      this.bookmarks.clear();
      this.initLocalStorage();
      await this.loadQuestionsForSubject(this.selectedSubject);
      this.renderHeader();
      this.renderSectionChips();
      this.filterQuestions('all');
    };
  }

  async loadQuestionsForSubject(subj) {
    let rawSubjectQuestions = await window.quizDataManager.getQuestions(subj);

    // Update the Question Count dropdown dynamically based on this subject total
    this.updateQuestionCountDropdown(rawSubjectQuestions.length, subj);

    // Shuffle questions randomly
    let allQuestions = this.shuffleArray(rawSubjectQuestions);

    // Filter by selected quiz length
    const countSelector = document.getElementById('question-count-selector');
    const selectedCountVal = countSelector ? countSelector.value : '20';

    if (selectedCountVal !== 'all') {
      const targetCount = parseInt(selectedCountVal, 10);
      if (!isNaN(targetCount) && targetCount > 0) {
        allQuestions = allQuestions.slice(0, targetCount);
      }
    }

    // Shuffle option choices for EVERY question so correct answer isn't always Option A
    allQuestions = allQuestions.map(q => this.shuffleQuestionOptions(q));

    // Renumber display IDs sequentially
    this.mcqs = allQuestions.map((q, idx) => ({
      ...q,
      displayId: idx + 1
    }));

    this.filteredMcqs = [...this.mcqs];
    this.currentIndex = 0;
    
    const totalEl = document.getElementById('stat-total-mcqs');
    if (totalEl) totalEl.textContent = this.mcqs.length;
  }

  updateQuestionCountDropdown(totalSubjectCount, subjName) {
    const countSelector = document.getElementById('question-count-selector');
    if (!countSelector) return;

    if (countSelector.dataset.activeSubject === subjName && countSelector.dataset.activeCount == totalSubjectCount) {
      return;
    }

    const previousVal = countSelector.value;

    const basePresets = [20, 50, 100, 200, 500];
    const validPresets = basePresets.filter(p => p < totalSubjectCount);

    let optionsHtml = validPresets.map(p => `<option value="${p}">${p} MCQs</option>`).join('');

    // Add exact total MCQs for this subject option
    optionsHtml += `<option value="${totalSubjectCount}">${totalSubjectCount} MCQs (All ${subjName})</option>`;
    
    // Add All MCQs option if different
    optionsHtml += `<option value="all">All ${totalSubjectCount} MCQs</option>`;

    countSelector.innerHTML = optionsHtml;
    countSelector.dataset.activeSubject = subjName;
    countSelector.dataset.activeCount = totalSubjectCount;

    const availableValues = Array.from(countSelector.options).map(o => o.value);
    if (availableValues.includes(previousVal)) {
      countSelector.value = previousVal;
    } else {
      countSelector.value = '20';
    }
  }

  shuffleQuestionOptions(q) {
    if (!q.options || !Array.isArray(q.options) || q.options.length < 2) return q;

    const correctText = q.options[q.answer !== undefined ? q.answer : 0];
    const shuffledOpts = this.shuffleArray(q.options);
    const newAnswerIndex = shuffledOpts.indexOf(correctText);

    return {
      ...q,
      options: shuffledOpts,
      answer: newAnswerIndex >= 0 ? newAnswerIndex : 0
    };
  }

  shuffleArray(arr) {
    const shuffled = [...arr];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  filterQuestions(sectionKey) {
    this.currentSection = sectionKey;
    if (sectionKey === 'all') {
      this.filteredMcqs = [...this.mcqs];
    } else if (sectionKey === 'bookmarked') {
      this.filteredMcqs = this.mcqs.filter(q => this.bookmarks.has(q.displayId || q.id));
    } else {
      this.filteredMcqs = this.mcqs.filter(q => q.sectionName === sectionKey || q.sectionId == sectionKey);
    }
    
    this.currentIndex = 0;
    this.renderCurrentQuestion();
    this.renderNavGrid();
    this.updateProgress();
  }

  getExamTimerDuration() {
    const totalMcqs = this.mcqs ? this.mcqs.length : 20;
    if (totalMcqs <= 25) {
      return 8 * 60; // 8 minutes for 20 MCQs
    } else if (totalMcqs <= 60) {
      return 20 * 60; // 20 minutes for 50 MCQs
    } else {
      return 35 * 60; // 35 minutes for 100+ MCQs
    }
  }

  toggleMode() {
    this.mode = (this.mode === 'practice') ? 'exam' : 'practice';
    quizAudio.playClick();
    this.saveState();
    
    if (this.mode === 'exam') {
      if (!this.timerInterval && !this.isExamSubmitted) {
        this.timerSeconds = this.getExamTimerDuration();
        this.startTimer();
      }
    } else if (this.mode === 'practice') {
      this.stopTimer();
    }

    this.renderHeader();
    this.renderCurrentQuestion();
    this.renderNavGrid();
  }

  startTimer() {
    if (this.timerInterval) clearInterval(this.timerInterval);
    if (!this.timerSeconds || this.timerSeconds <= 0) {
      this.timerSeconds = this.getExamTimerDuration();
    }
    this.updateTimerDisplay();
    this.timerInterval = setInterval(() => {
      if (this.timerSeconds > 0) {
        this.timerSeconds--;
        this.updateTimerDisplay();
      } else {
        this.stopTimer();
        this.submitExam(true);
      }
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  updateTimerDisplay() {
    const el = document.getElementById('timer-display');
    if (!el) return;
    const mins = Math.floor(this.timerSeconds / 60);
    const secs = this.timerSeconds % 60;
    el.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  toggleBookmark(questionId) {
    quizAudio.playClick();
    if (this.bookmarks.has(questionId)) {
      this.bookmarks.delete(questionId);
    } else {
      this.bookmarks.add(questionId);
    }
    this.saveState();
    this.renderCurrentQuestion();
    this.renderNavGrid();
  }

  selectOption(optIdx) {
    const currentQ = this.filteredMcqs[this.currentIndex];
    if (!currentQ) return;

    const qId = currentQ.displayId || currentQ.id;

    // Save answer
    this.userAnswers[qId] = optIdx;
    this.saveState();

    // Play sound based on mode
    if (this.mode === 'practice') {
      if (optIdx === currentQ.answer) {
        quizAudio.playCorrect();
      } else {
        quizAudio.playIncorrect();
      }
    } else {
      quizAudio.playClick();
    }

    this.renderCurrentQuestion();
    this.renderNavGrid();
    this.updateProgress();
  }

  nextQuestion() {
    if (this.currentIndex < this.filteredMcqs.length - 1) {
      quizAudio.playClick();
      this.currentIndex++;
      this.renderCurrentQuestion();
      this.renderNavGrid();
    }
  }

  prevQuestion() {
    if (this.currentIndex > 0) {
      quizAudio.playClick();
      this.currentIndex--;
      this.renderCurrentQuestion();
      this.renderNavGrid();
    }
  }

  jumpToQuestion(idx) {
    if (idx >= 0 && idx < this.filteredMcqs.length) {
      quizAudio.playClick();
      this.currentIndex = idx;
      this.renderCurrentQuestion();
      this.renderNavGrid();
    }
  }

  updateProgress() {
    const total = this.filteredMcqs.length;
    if (total === 0) return;
    const answeredCount = this.filteredMcqs.filter(q => this.userAnswers[q.displayId || q.id] !== undefined).length;
    const pct = Math.round((answeredCount / total) * 100);

    const fill = document.getElementById('progress-fill');
    const text = document.getElementById('progress-text');
    if (fill) fill.style.width = `${pct}%`;
    if (text) text.textContent = `${answeredCount} / ${total} (${pct}%)`;
  }

  renderHeader() {
    const modeBadge = document.getElementById('mode-badge');
    if (modeBadge) {
      modeBadge.className = `badge-mode ${this.mode}`;
      modeBadge.innerHTML = this.mode === 'practice' 
        ? '💡 Practice Mode' 
        : '⏱️ Exam Mode';
    }

    const timerPill = document.getElementById('timer-pill');
    if (timerPill) {
      timerPill.style.display = this.mode === 'exam' ? 'flex' : 'none';
    }

    const brandTitle = document.getElementById('brand-title-el');
    const brandSub = document.getElementById('brand-subtitle-el');
    const brandIcon = document.getElementById('brand-icon-el');
    if (brandTitle) {
      brandTitle.textContent = this.selectedSubject === 'All' ? 'Universal Quiz Master' : `${this.selectedSubject} Master Test`;
    }
    if (brandSub) {
      brandSub.textContent = `${this.mcqs.length} MCQs Assessment`;
    }
    if (brandIcon && brandIcon.tagName !== 'IMG') {
      if (this.selectedSubject.includes('C++')) brandIcon.textContent = 'C++';
      else if (this.selectedSubject.includes('Python')) brandIcon.textContent = '🐍';
      else if (this.selectedSubject.includes('JavaScript')) brandIcon.textContent = 'JS';
      else if (this.selectedSubject.includes('Web')) brandIcon.textContent = '🌐';
      else brandIcon.textContent = '⚡';
    }
  }

  renderSectionChips() {
    const container = document.getElementById('section-chips');
    if (!container) return;

    const uniqueSections = new Set();
    this.mcqs.forEach(q => {
      if (q.sectionName) uniqueSections.add(q.sectionName);
    });

    const sections = [
      { id: 'all', name: `⚡ All ${this.mcqs.length} Questions` },
      ...Array.from(uniqueSections).map((sec, idx) => ({
        id: sec,
        name: `${idx + 1}. ${sec}`
      })),
      { id: 'bookmarked', name: '⭐ Bookmarked' }
    ];

    container.innerHTML = sections.map(sec => `
      <div class="chip ${this.currentSection === sec.id ? 'active' : ''}" data-section="${sec.id}">
        ${sec.name}
      </div>
    `).join('');

    container.querySelectorAll('.chip').forEach(chip => {
      chip.addEventListener('click', (e) => {
        const secId = e.currentTarget.dataset.section;
        quizAudio.playClick();
        this.filterQuestions(secId);
        this.renderSectionChips();
      });
    });
  }

  renderCurrentQuestion() {
    const container = document.getElementById('question-area');
    if (!container) return;

    if (this.filteredMcqs.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 60px 20px;">
          <div style="font-size: 3rem; margin-bottom: 16px;">⭐</div>
          <h2>No Questions Available</h2>
          <p style="color: var(--text-muted); margin-top: 8px;">
            ${this.currentSection === 'bookmarked' ? 'Click the star icon on any question to bookmark it.' : 'Use the Admin panel to upload MCQs for this subject.'}
          </p>
        </div>
      `;
      return;
    }

    const q = this.filteredMcqs[this.currentIndex];
    const qId = q.displayId || q.id;
    const isBookmarked = this.bookmarks.has(qId);
    const selectedOpt = this.userAnswers[qId];
    const hasAnswered = selectedOpt !== undefined;

    const letterLabels = ['A', 'B', 'C', 'D', 'E', 'F'];

    let codeSnippetHtml = '';
    if (q.code) {
      codeSnippetHtml = `
        <div class="code-block-wrapper">
          <div class="code-header">
            <span>Code Snippet (${q.subject || 'Code'})</span>
          </div>
          <pre><code>${this.escapeHtml(q.code)}</code></pre>
        </div>
      `;
    }

    let explanationHtml = '';
    if (this.mode === 'practice' && hasAnswered) {
      const isCorrect = selectedOpt === q.answer;
      explanationHtml = `
        <div class="explanation-box fade-in" style="${!isCorrect ? 'background: rgba(248, 113, 113, 0.08); border-color: rgba(248, 113, 113, 0.25);' : ''}">
          <div class="explanation-title" style="color: ${isCorrect ? 'var(--accent-green)' : 'var(--accent-red)'}">
            ${isCorrect ? '✅ Correct Answer!' : '❌ Incorrect Choice'}
          </div>
          <div class="explanation-text">
            <strong>Explanation:</strong> ${this.escapeHtml(q.explanation || 'No explanation provided.')}
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="question-card fade-in">
        <div>
          <div class="q-header">
            <div class="q-meta">
              <span class="q-number">Q${qId} / ${this.mcqs.length}</span>
              <span class="q-section-title">${q.subject || 'General'} • ${q.sectionName || 'General'}</span>
            </div>
            <button class="bookmark-btn ${isBookmarked ? 'active' : ''}" id="btn-bookmark" title="Bookmark Question">
              ★
            </button>
          </div>

          <div class="q-text">${this.escapeHtml(q.question)}</div>
          
          ${codeSnippetHtml}

          <div class="options-grid">
            ${q.options.map((opt, idx) => {
              let optClass = 'option-btn';
              if (selectedOpt === idx) optClass += ' selected';

              if (this.mode === 'practice' && hasAnswered) {
                optClass += ' disabled';
                if (idx === q.answer) optClass += ' correct';
                else if (selectedOpt === idx) optClass += ' wrong';
              }

              return `
                <button class="${optClass}" data-opt="${idx}">
                  <span class="option-letter">${letterLabels[idx]}</span>
                  <span>${this.escapeHtml(opt)}</span>
                </button>
              `;
            }).join('')}
          </div>

          ${explanationHtml}
        </div>

        <div class="q-footer">
          <button class="btn-secondary" id="btn-prev" ${this.currentIndex === 0 ? 'disabled style="opacity:0.4; cursor:default;"' : ''}>
            ← Previous
          </button>

          <span style="font-size:0.85rem; color:var(--text-muted);">
            Item ${this.currentIndex + 1} of ${this.filteredMcqs.length}
          </span>

          <button class="btn-primary" id="btn-next">
            ${this.currentIndex === this.filteredMcqs.length - 1 ? 'Finish / Review →' : 'Next Question →'}
          </button>
        </div>
      </div>
    `;

    document.getElementById('btn-bookmark')?.addEventListener('click', () => this.toggleBookmark(qId));
    document.getElementById('btn-prev')?.addEventListener('click', () => this.prevQuestion());
    document.getElementById('btn-next')?.addEventListener('click', () => {
      if (this.currentIndex === this.filteredMcqs.length - 1) {
        this.renderResultsScreen();
      } else {
        this.nextQuestion();
      }
    });

    container.querySelectorAll('.option-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const optIdx = parseInt(e.currentTarget.dataset.opt, 10);
        this.selectOption(optIdx);
      });
    });
  }

  renderNavGrid() {
    const gridEl = document.getElementById('nav-grid');
    const answeredCountEl = document.getElementById('stat-answered');
    const bookmarkedCountEl = document.getElementById('stat-bookmarked');
    if (!gridEl) return;

    if (answeredCountEl) answeredCountEl.textContent = Object.keys(this.userAnswers).length;
    if (bookmarkedCountEl) bookmarkedCountEl.textContent = this.bookmarks.size;

    gridEl.innerHTML = this.filteredMcqs.map((q, idx) => {
      const qId = q.displayId || q.id;
      const isCurrent = idx === this.currentIndex;
      const isAnswered = this.userAnswers[qId] !== undefined;
      const isBookmarked = this.bookmarks.has(qId);

      let cellClass = 'grid-cell';
      if (isCurrent) cellClass += ' active';
      if (isAnswered) cellClass += ' answered';

      if (this.mode === 'practice' && isAnswered) {
        if (this.userAnswers[qId] === q.answer) cellClass += ' correct-ans';
        else cellClass += ' wrong-ans';
      }

      return `
        <div class="${cellClass}" data-idx="${idx}" title="Question ${qId}">
          ${qId}
          ${isBookmarked ? '<span class="bookmark-dot"></span>' : ''}
        </div>
      `;
    }).join('');

    gridEl.querySelectorAll('.grid-cell').forEach(cell => {
      cell.addEventListener('click', (e) => {
        const idx = parseInt(e.currentTarget.dataset.idx, 10);
        this.jumpToQuestion(idx);
      });
    });
  }

  renderResultsScreen() {
    this.stopTimer();
    const mainContainer = document.getElementById('quiz-view');
    const resultsContainer = document.getElementById('results-view');
    if (!mainContainer || !resultsContainer) return;

    mainContainer.style.display = 'none';
    resultsContainer.style.display = 'block';

    const total = this.mcqs.length;
    let correctCount = 0;
    let wrongCount = 0;
    let unattemptedCount = 0;

    const sectionStats = {};

    this.mcqs.forEach(q => {
      const secName = q.sectionName || 'General';
      if (!sectionStats[secName]) {
        sectionStats[secName] = { total: 0, correct: 0 };
      }
      sectionStats[secName].total++;

      const qId = q.displayId || q.id;
      const userAns = this.userAnswers[qId];
      if (userAns === undefined) {
        unattemptedCount++;
      } else if (userAns === q.answer) {
        correctCount++;
        sectionStats[secName].correct++;
      } else {
        wrongCount++;
      }
    });

    const percent = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    if (percent >= 70) {
      quizAudio.playFanfare();
    }

    resultsContainer.innerHTML = `
      <div class="results-container">
        <div class="glass-panel results-hero">
          <div class="score-badge-circle">
            <span class="score-percent">${percent}%</span>
            <span class="score-subtitle">${correctCount} / ${total} Correct</span>
          </div>

          <h2 class="results-title">${percent >= 70 ? '🎉 Congratulations! Master Passed' : '💪 Good Effort! Keep Practicing'}</h2>
          <p class="results-desc">
            ${percent >= 70 
              ? `You have demonstrated solid conceptual knowledge in ${this.selectedSubject}!`
              : 'Review your missed topics below and take another attempt to boost your score.'}
          </p>

          <div style="margin-top: 18px; max-width: 360px; margin-left: auto; margin-right: auto; text-align: left;">
            <label style="font-size: 0.85rem; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 6px; text-align: center;">
              🎓 Student Full Name for Certificate:
            </label>
            <input type="text" id="cert-student-name" class="admin-input" placeholder="Enter your name..." value="${localStorage.getItem('student_name') || ''}" style="text-align: center; font-weight: 700; font-size: 1.05rem; padding: 10px 14px; border-radius: 10px;">
          </div>

          <div style="display:flex; justify-content:center; gap:16px; margin-top:20px;">
            <button class="btn-primary" id="btn-cert" ${percent < 70 ? 'style="display:none;"' : ''}>
              📜 View / Claim Official Certificate
            </button>
            <button class="btn-secondary" id="btn-restart">
              🔄 Retake Quiz
            </button>
          </div>
        </div>

        <div class="summary-cards-row">
          <div class="summary-card">
            <div class="summary-val green">${correctCount}</div>
            <div class="summary-lbl">Correct Answers</div>
          </div>
          <div class="summary-card">
            <div class="summary-val red">${wrongCount}</div>
            <div class="summary-lbl">Incorrect Answers</div>
          </div>
          <div class="summary-card">
            <div class="summary-val yellow">${unattemptedCount}</div>
            <div class="summary-lbl">Unattempted</div>
          </div>
          <div class="summary-card">
            <div class="summary-val blue">${percent}%</div>
            <div class="summary-lbl">Overall Accuracy</div>
          </div>
        </div>

        <div class="glass-panel breakdown-panel">
          <h3 style="font-size:1.2rem; font-weight:700; margin-bottom:20px;">Topic-wise Accuracy Breakdown</h3>
          ${Object.entries(sectionStats).map(([secTitle, data]) => {
            const secPct = data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0;
            return `
              <div class="section-bar-item">
                <div class="section-bar-header">
                  <span>${secTitle}</span>
                  <span>${data.correct} / ${data.total} (${secPct}%)</span>
                </div>
                <div class="mini-progress-track">
                  <div class="mini-progress-fill" style="width: ${secPct}%;"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    document.getElementById('btn-cert')?.addEventListener('click', () => this.showCertificate(percent));
    document.getElementById('btn-restart')?.addEventListener('click', () => {
      this.userAnswers = {};
      this.saveState();
      mainContainer.style.display = 'block';
      resultsContainer.style.display = 'none';
      this.init();
    });
  }

  showCertificate(percent) {
    const certModal = document.getElementById('cert-modal');
    if (!certModal) return;

    let studentName = document.getElementById('cert-student-name')?.value?.trim();
    if (!studentName) {
      studentName = prompt('📜 Enter your full name to print on your Official Certificate:', localStorage.getItem('student_name') || '');
    }

    if (!studentName || !studentName.trim()) {
      studentName = 'Master Candidate';
    } else {
      localStorage.setItem('student_name', studentName.trim());
    }

    const nameEl = document.getElementById('cert-name-display');
    if (nameEl) nameEl.textContent = studentName.trim();

    certModal.style.display = 'flex';
    document.getElementById('cert-score-display').textContent = `${percent}%`;
    document.getElementById('cert-date-display').textContent = new Date().toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric'
    });

    const subjName = this.selectedSubject === 'All' ? 'Universal Academic' : `${this.selectedSubject}`;
    const certSubjText = document.getElementById('cert-subject-text');
    const certSubText = document.getElementById('cert-subject-sub');
    if (certSubjText) certSubjText.textContent = subjName;
    if (certSubText) certSubText.textContent = `${subjName} Master Assessment`;

    document.getElementById('btn-close-cert')?.addEventListener('click', () => {
      certModal.style.display = 'none';
    });

    document.getElementById('btn-print-cert')?.addEventListener('click', () => {
      window.print();
    });
  }

  setupEventListeners() {
    document.getElementById('mode-badge')?.addEventListener('click', () => this.toggleMode());
    document.getElementById('btn-submit-exam')?.addEventListener('click', () => {
      if (confirm('Are you sure you want to finish and submit the quiz?')) {
        this.renderResultsScreen();
      }
    });
    document.getElementById('audio-toggle')?.addEventListener('click', (e) => {
      const isMuted = quizAudio.toggleMute();
      e.currentTarget.textContent = isMuted ? '🔇' : '🔊';
    });

    document.getElementById('question-count-selector')?.addEventListener('change', async () => {
      this.userAnswers = {};
      this.bookmarks.clear();
      await this.loadQuestionsForSubject(this.selectedSubject);
      this.timerSeconds = this.getExamTimerDuration();
      this.updateTimerDisplay();
      this.renderSectionChips();
      this.filterQuestions('all');
    });

    // Student Upload & Generate MCQs Modal
    this.setupUploadModalListeners();

    // Secret Admin Shortcut: Ctrl + Shift + A
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        this.promptAdminAccess();
      }
    });
  }

  setupUploadModalListeners() {
    const modal = document.getElementById('upload-modal');
    if (!modal) return;

    const openBtn = document.getElementById('btn-open-upload');
    const closeBtn = document.getElementById('btn-close-upload');
    const dropzone = document.getElementById('student-dropzone');
    const fileInput = document.getElementById('student-file-input');
    const parseBtn = document.getElementById('btn-student-parse');
    const clearBtn = document.getElementById('btn-student-clear');
    const generateBtn = document.getElementById('btn-student-generate');
    const rawInput = document.getElementById('student-raw-input');
    const formatSelect = document.getElementById('student-format-select');

    const closeModal = () => {
      modal.style.display = 'none';
    };

    openBtn?.addEventListener('click', () => {
      modal.style.display = 'flex';
    });

    closeBtn?.addEventListener('click', closeModal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    if (dropzone && fileInput) {
      dropzone.addEventListener('click', () => fileInput.click());

      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('drag-active');
      });

      dropzone.addEventListener('dragleave', () => {
        dropzone.classList.remove('drag-active');
      });

      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('drag-active');
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
          this.handleStudentUploadFile(e.dataTransfer.files[0]);
        }
      });

      fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
          this.handleStudentUploadFile(e.target.files[0]);
        }
      });
    }

    parseBtn?.addEventListener('click', () => {
      const text = rawInput?.value || '';
      if (!text.trim()) {
        this.showUploadStatus('Please upload a .docx, .txt, or .aiken file, or paste MCQ text above.', 'error');
        return;
      }
      this.parseStudentUploadText(text);
    });

    formatSelect?.addEventListener('change', () => {
      const text = rawInput?.value || '';
      if (text.trim()) {
        this.parseStudentUploadText(text);
      }
    });

    clearBtn?.addEventListener('click', () => {
      this.studentParsedMcqs = [];
      this.studentUploadFilename = '';
      if (rawInput) rawInput.value = '';
      if (fileInput) fileInput.value = '';
      const subjInput = document.getElementById('student-subject-input');
      if (subjInput) subjInput.value = '';
      const badge = document.getElementById('student-file-badge');
      if (badge) {
        badge.style.display = 'none';
        badge.textContent = '';
      }
      const status = document.getElementById('student-parse-status');
      if (status) status.style.display = 'none';
      const preview = document.getElementById('student-preview-area');
      if (preview) preview.innerHTML = '';
      if (generateBtn) generateBtn.disabled = true;
    });

    generateBtn?.addEventListener('click', async () => {
      await this.generateQuizFromUploadedMcqs();
    });
  }

  async handleStudentUploadFile(file) {
    if (!window.MCQParser) {
      this.showUploadStatus('Parser module failed to load. Please refresh the page.', 'error');
      return;
    }

    const badge = document.getElementById('student-file-badge');
    const rawInput = document.getElementById('student-raw-input');
    const subjInput = document.getElementById('student-subject-input');
    const formatSelect = document.getElementById('student-format-select');

    try {
      this.showUploadStatus(`Reading ${file.name}...`, 'info');
      const text = await window.MCQParser.extractTextFromFile(file);
      this.studentUploadFilename = file.name;

      if (rawInput) rawInput.value = text;
      if (subjInput && !subjInput.value.trim()) {
        subjInput.value = window.MCQParser.cleanSubjectFromFilename(file.name);
      }

      if (badge) {
        badge.style.display = 'inline-flex';
        badge.textContent = `📄 Loaded: ${file.name}`;
      }

      if (formatSelect && window.MCQParser.getFileExtension(file.name) === '.aiken') {
        formatSelect.value = 'aiken';
      }

      this.parseStudentUploadText(text);
    } catch (err) {
      this.studentParsedMcqs = [];
      this.renderStudentUploadPreview([], []);
      this.showUploadStatus(`❌ ${err.message}`, 'error');
    }
  }

  parseStudentUploadText(rawText) {
    if (!window.MCQParser) return;

    const subjInput = document.getElementById('student-subject-input');
    const formatSelect = document.getElementById('student-format-select');
    const overrideSubject = subjInput?.value?.trim() || '';
    const defaultSubject = this.studentUploadFilename
      ? window.MCQParser.cleanSubjectFromFilename(this.studentUploadFilename)
      : 'My Uploaded Quiz';
    const format = formatSelect?.value || 'auto';

    const { questions, warnings, detectedFormat } = window.MCQParser.parse(rawText, {
      format,
      overrideSubject,
      defaultSubject,
      defaultSection: 'Uploaded'
    });

    this.studentParsedMcqs = questions;
    this.renderStudentUploadPreview(questions, warnings);

    const fmtLabel = detectedFormat === 'aiken' ? 'Aiken' : 'Standard TXT';
    if (questions.length === 0) {
      this.showUploadStatus(
        `No valid MCQs detected (${fmtLabel}). Check the format guide below and make sure each question has at least 2 options and an ANSWER/Correct line.`,
        'error'
      );
    } else if (warnings.length > 0) {
      this.showUploadStatus(
        `Parsed ${questions.length} MCQ${questions.length === 1 ? '' : 's'} (${fmtLabel}) with ${warnings.length} notice${warnings.length === 1 ? '' : 's'}. Review below or click "Generate & Start Quiz".`,
        'warning'
      );
    } else {
      this.showUploadStatus(
        `✅ Ready! Parsed ${questions.length} MCQ${questions.length === 1 ? '' : 's'} (${fmtLabel} format). Click "Generate & Start Quiz" to begin.`,
        'success'
      );
    }
  }

  showUploadStatus(message, type = 'info') {
    const el = document.getElementById('student-parse-status');
    if (!el) return;
    el.style.display = 'block';
    el.className = `upload-parse-status ${type}`;
    el.textContent = message;
  }

  renderStudentUploadPreview(questions, warnings = []) {
    const container = document.getElementById('student-preview-area');
    const generateBtn = document.getElementById('btn-student-generate');
    if (generateBtn) generateBtn.disabled = questions.length === 0;
    if (!container) return;

    const letterLabels = ['A', 'B', 'C', 'D', 'E', 'F'];
    const maxPreview = 10;
    let html = '';

    if (warnings.length > 0) {
      html += `
        <div class="upload-warnings-box">
          <strong>Parser notices:</strong>
          <ul>
            ${warnings.slice(0, 5).map(w => `<li>${this.escapeHtml(w)}</li>`).join('')}
            ${warnings.length > 5 ? `<li>...and ${warnings.length - 5} more notice(s).</li>` : ''}
          </ul>
        </div>
      `;
    }

    if (questions.length > 0) {
      html += questions.slice(0, maxPreview).map((q, idx) => `
        <div class="parsed-item-card" style="padding: 12px 14px;">
          <div class="parsed-item-header" style="margin-bottom: 6px;">
            <span class="chip-mini">${this.escapeHtml(q.subject || 'Uploaded Quiz')}</span>
            <span style="font-size: 0.8rem; color: var(--text-muted); font-weight: 600;">Q${idx + 1}</span>
          </div>
          <div style="font-weight: 600; font-size: 0.9rem; margin-bottom: 6px;">${this.escapeHtml(q.question)}</div>
          <div class="preview-options-grid">
            ${(q.options || []).map((opt, optIdx) => `
              <div class="preview-opt ${optIdx === q.answer ? 'correct' : ''}">
                <strong>${letterLabels[optIdx] || optIdx + 1}:</strong> ${this.escapeHtml(opt)}${optIdx === q.answer ? ' ✓' : ''}
              </div>
            `).join('')}
          </div>
          ${q.explanation ? `<div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 6px;"><strong>Explanation:</strong> ${this.escapeHtml(q.explanation)}</div>` : ''}
        </div>
      `).join('');

      if (questions.length > maxPreview) {
        html += `<div class="upload-more-note">Showing first ${maxPreview} of ${questions.length} parsed MCQs.</div>`;
      }
    }

    container.innerHTML = html;
  }

  async generateQuizFromUploadedMcqs() {
    if (!this.studentParsedMcqs || this.studentParsedMcqs.length === 0) return;

    const subjInput = document.getElementById('student-subject-input');
    const overrideSubj = subjInput?.value?.trim();
    const targetSubject = overrideSubj || this.studentParsedMcqs[0].subject || 'My Uploaded Quiz';

    const normalized = this.studentParsedMcqs.map(q => ({
      ...q,
      subject: targetSubject
    }));

    const res = await window.quizDataManager.saveQuestions(normalized);
    if (!res.success && !res.localSuccess) {
      this.showUploadStatus(`❌ Could not save MCQs: ${res.error || 'LocalStorage quota exceeded'}`, 'error');
      return;
    }

    // Switch directly to the newly uploaded quiz subject and reset quiz view
    this.selectedSubject = targetSubject;
    localStorage.setItem('quiz_selected_subject', targetSubject);
    this.userAnswers = {};
    this.bookmarks.clear();
    this.isExamSubmitted = false;
    this.stopTimer();
    this.saveState();

    // Ensure results screen is hidden and quiz view is shown
    const quizView = document.getElementById('quiz-view');
    const resultsView = document.getElementById('results-view');
    if (quizView) quizView.style.display = 'block';
    if (resultsView) resultsView.style.display = 'none';

    // Close modal
    const modal = document.getElementById('upload-modal');
    if (modal) modal.style.display = 'none';

    await this.populateSubjectDropdown();
    const countSelector = document.getElementById('question-count-selector');
    if (countSelector) {
      countSelector.dataset.activeSubject = '';
      countSelector.dataset.activeCount = '';
    }
    await this.loadQuestionsForSubject(this.selectedSubject);
    this.renderHeader();
    this.renderSectionChips();
    this.filterQuestions('all');
  }

  promptAdminAccess() {
    const savedPasskey = localStorage.getItem('admin_passkey') || 'admin123';
    const input = prompt('🔒 Admin Access Required. Enter Passkey:');
    if (input === null) return;
    
    if (input === savedPasskey) {
      sessionStorage.setItem('admin_authenticated', 'true');
      window.location.href = 'admin.html';
    } else {
      alert('❌ Invalid passkey.');
    }
  }

  escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}

// Bootstrap on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  window.app = new UniversalQuizApp();
  window.app.init();
});
