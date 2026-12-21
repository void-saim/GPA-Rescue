/**
 * Universal Quiz App - Admin Portal Logic & TXT Parser
 */

class AdminPortal {
  constructor() {
    this.parsedQuestions = [];
    this.existingQuestions = [];
    this.currentSubjectFilter = 'All';
    this.init();
  }

  init() {
    this.checkPasskeyAuth();
    this.loadSavedConfig();
    this.setupEventListeners();
    this.loadExistingQuestions();
  }

  checkPasskeyAuth() {
    const overlay = document.getElementById('admin-auth-overlay');
    if (!overlay) return;

    if (sessionStorage.getItem('admin_authenticated') === 'true') {
      overlay.style.display = 'none';
    } else {
      overlay.style.display = 'flex';
    }
  }

  loadSavedConfig() {
    this.updateStatusBadge();
  }

  async updateStatusBadge() {
    const badge = document.getElementById('connection-status');
    if (!badge) return;

    const hasApi = window.quizDataManager && await window.quizDataManager.checkLocalApi();
    if (hasApi) {
      badge.className = 'status-badge online';
      badge.innerHTML = '🟢 Offline Python Storage (data/custom_mcqs.json)';
    } else {
      badge.className = 'status-badge offline';
      badge.innerHTML = '🟡 Offline Browser LocalStorage';
    }
  }

  setupEventListeners() {
    // Passkey Unlock Button & Enter Key
    const unlockBtn = document.getElementById('btn-unlock-admin');
    const passkeyInput = document.getElementById('admin-passkey-input');
    const errorMsg = document.getElementById('passkey-error-msg');

    const handleUnlock = () => {
      const savedPasskey = localStorage.getItem('admin_passkey') || 'admin123';
      if (passkeyInput && passkeyInput.value === savedPasskey) {
        sessionStorage.setItem('admin_authenticated', 'true');
        document.getElementById('admin-auth-overlay').style.display = 'none';
        if (errorMsg) errorMsg.style.display = 'none';
      } else {
        if (errorMsg) errorMsg.style.display = 'block';
      }
    };

    unlockBtn?.addEventListener('click', handleUnlock);
    passkeyInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleUnlock();
    });

    // Change Admin Passkey Button
    document.getElementById('btn-change-passkey')?.addEventListener('click', () => {
      const newKey = document.getElementById('new-admin-passkey')?.value || '';
      if (!newKey.trim()) {
        alert('Please enter a valid non-empty passkey.');
        return;
      }
      localStorage.setItem('admin_passkey', newKey.trim());
      alert('🔒 Admin passkey updated successfully!');
      document.getElementById('new-admin-passkey').value = '';
    });

    // Configuration Save Button
    document.getElementById('btn-save-config')?.addEventListener('click', () => {
      const url = document.getElementById('supabase-url')?.value || '';
      const key = document.getElementById('supabase-key')?.value || '';
      
      window.quizDataManager.saveConfig(url, key);
      this.updateStatusBadge();
      
      if (window.quizDataManager.isSupabaseConnected()) {
        alert('🟢 Supabase Cloud connected successfully!');
      } else {
        alert('⚠️ Supabase connection pending. Please check credentials or refresh the page.');
      }
      this.loadExistingQuestions();
    });

    // Drag and Drop Zone
    const dropzone = document.getElementById('dropzone');
    const fileInput = document.getElementById('file-input');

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
          this.handleFile(e.dataTransfer.files[0]);
        }
      });

      fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
          this.handleFile(e.target.files[0]);
        }
      });
    }

    // Parse Text Area Button
    document.getElementById('btn-parse-text')?.addEventListener('click', () => {
      const text = document.getElementById('txt-raw-input')?.value || '';
      if (!text.trim()) {
        alert('Please paste TXT content or upload a file first.');
        return;
      }
      this.parseTxtContent(text);
    });

    // Upload to DB Button
    document.getElementById('btn-upload-db')?.addEventListener('click', () => {
      this.uploadParsedQuestions();
    });

    // Direct Export Parsed MCQs Button
    document.getElementById('btn-export-parsed')?.addEventListener('click', () => {
      this.exportParsedQuestions();
    });

    // Clear Parsed Queue Button
    document.getElementById('btn-clear-queue')?.addEventListener('click', () => {
      this.parsedQuestions = [];
      this.renderParsedPreview();
    });

    // Subject Filter in DB Manager
    document.getElementById('db-subject-filter')?.addEventListener('change', (e) => {
      this.currentSubjectFilter = e.target.value;
      this.renderExistingQuestions();
    });

    // Export mcqs.js Dataset Button
    document.getElementById('btn-export-mcqs')?.addEventListener('click', async () => {
      const allQs = await window.quizDataManager.getQuestions('All');
      const exportList = [...allQs];

      // Include queue items if available
      if (this.parsedQuestions && this.parsedQuestions.length > 0) {
        this.parsedQuestions.forEach(pq => {
          if (!exportList.some(q => q.question === pq.question)) {
            exportList.push(pq);
          }
        });
      }

      if (exportList.length === 0) {
        alert('No questions in database or preview queue to export.');
        return;
      }

      this.downloadMcqsFile(exportList);
    });

    // Delete Category Button
    document.getElementById('btn-clear-subject')?.addEventListener('click', async () => {
      const targetSubj = this.currentSubjectFilter;
      const targetDesc = targetSubj === 'All' ? 'ALL questions in the database' : `questions for subject "${targetSubj}"`;

      if (confirm(`⚠️ Are you sure you want to delete ${targetDesc}?`)) {
        await window.quizDataManager.clearSubjectQuestions(targetSubj);
        alert(`Cleared ${targetDesc}!`);
        this.currentSubjectFilter = 'All';
        await this.loadExistingQuestions();
      }
    });
  }

  async handleFile(file) {
    try {
      const content = await window.MCQParser.extractTextFromFile(file);
      document.getElementById('txt-raw-input').value = content;
      this.parseTxtContent(content, file.name);
    } catch (err) {
      alert(err.message || 'Please select a valid .docx, .txt, or .aiken file.');
    }
  }

  /**
   * Delegates parsing to the shared Universal MCQParser (js/parser.js)
   * supporting .docx, .txt, and Moodle Aiken format.
   */
  parseTxtContent(rawText, filename = '') {
    const overrideSubject = document.getElementById('override-subject-input')?.value?.trim() || '';
    const defaultSubject = filename
      ? window.MCQParser.cleanSubjectFromFilename(filename)
      : 'Generative AI';
    const format = window.MCQParser.getFileExtension(filename) === '.aiken' ? 'aiken' : 'auto';

    const { questions } = window.MCQParser.parse(rawText, {
      format,
      overrideSubject,
      defaultSubject,
      defaultSection: 'General'
    });

    this.parsedQuestions = questions;
    this.renderParsedPreview();
  }

  exportParsedQuestions() {
    if (!this.parsedQuestions || this.parsedQuestions.length === 0) {
      alert('No parsed questions to export.');
      return;
    }
    this.downloadMcqsFile(this.parsedQuestions);
  }

  downloadMcqsFile(questionsList) {
    const fileContent = `const mcqsData = ${JSON.stringify(questionsList, null, 2)};\n\nif (typeof module !== 'undefined' && module.exports) {\n  module.exports = mcqsData;\n}\n`;
    const blob = new Blob([fileContent], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mcqs.js';
    a.click();
    URL.revokeObjectURL(url);
    alert(`💾 Downloaded mcqs.js containing ${questionsList.length} questions! Replace js/mcqs.js in your project code to deploy these MCQs.`);
  }

  renderParsedPreview() {
    const container = document.getElementById('parsed-preview-area');
    const uploadBtn = document.getElementById('btn-upload-db');
    const exportParsedBtn = document.getElementById('btn-export-parsed');
    const countEl = document.getElementById('parsed-count');

    if (!container) return;

    const count = this.parsedQuestions.length;
    if (countEl) countEl.textContent = count;

    if (count === 0) {
      container.innerHTML = `
        <div style="text-align:center; padding: 40px 20px; color: var(--text-muted);">
          📥 No parsed questions yet. Drop a .txt file above or paste TXT content and click "Parse TXT File".
        </div>
      `;
      if (uploadBtn) uploadBtn.disabled = true;
      if (exportParsedBtn) exportParsedBtn.disabled = true;
      return;
    }

    if (uploadBtn) uploadBtn.disabled = false;
    if (exportParsedBtn) exportParsedBtn.disabled = false;

    const letterLabels = ['A', 'B', 'C', 'D'];
    const maxPreviewDisplay = 24;
    const previewList = this.parsedQuestions.slice(0, maxPreviewDisplay);

    let html = previewList.map((q, idx) => {
      const isValidOptions = q.options && q.options.length === 4;
      return `
        <div class="parsed-item-card ${isValidOptions ? '' : 'invalid'}">
          <div class="parsed-item-header">
            <div>
              <span class="chip-mini">${q.subject || 'General'}</span>
              <span class="chip-mini muted">${q.sectionName || 'General'}</span>
            </div>
            <div style="font-weight: 600; font-size: 0.85rem;">
              Question #${idx + 1}
            </div>
          </div>

          <div style="font-weight: 600; margin-bottom: 8px;">${this.escapeHtml(q.question)}</div>

          ${q.code ? `<pre class="mini-code"><code>${this.escapeHtml(q.code)}</code></pre>` : ''}

          <div class="preview-options-grid">
            ${(q.options || []).map((opt, optIdx) => `
              <div class="preview-opt ${optIdx === q.answer ? 'correct' : ''}">
                <strong>${letterLabels[optIdx]}:</strong> ${this.escapeHtml(opt)}
                ${optIdx === q.answer ? ' ✓' : ''}
              </div>
            `).join('')}
          </div>

          ${q.explanation ? `
            <div style="font-size: 0.82rem; color: var(--text-muted); margin-top: 8px;">
              <strong>Explanation:</strong> ${this.escapeHtml(q.explanation)}
            </div>
          ` : ''}
        </div>
      `;
    }).join('');

    if (count > maxPreviewDisplay) {
      html += `
        <div style="grid-column: 1 / -1; text-align: center; padding: 16px; background: rgba(255,255,255,0.03); border-radius: 12px; border: 1px dashed rgba(255,255,255,0.1); color: var(--accent-cyan); font-weight: 600;">
          ⚡ Displaying first ${maxPreviewDisplay} preview cards. All ${count} questions are parsed and ready for Upload / Export!
        </div>
      `;
    }

    container.innerHTML = html;
  }

  async uploadParsedQuestions() {
    if (this.parsedQuestions.length === 0) return;

    const uploadBtn = document.getElementById('btn-upload-db');
    const totalCount = this.parsedQuestions.length;

    if (uploadBtn) {
      uploadBtn.disabled = true;
      uploadBtn.textContent = `⏳ Uploading (0/${totalCount})...`;
    }

    try {
      const { supabaseSuccess, localSuccess, supabaseErrorMsg } = await window.quizDataManager.saveQuestions(
        this.parsedQuestions,
        (current, total) => {
          if (uploadBtn) uploadBtn.textContent = `⏳ Uploading (${current}/${total})...`;
        }
      );

      if (uploadBtn) {
        uploadBtn.disabled = false;
        uploadBtn.textContent = '🚀 Upload All Parsed MCQs to Database';
      }

      let msg = '';
      if (localSuccess) {
        msg = `✅ Saved ${totalCount} questions locally offline!`;
      } else {
        msg = `ℹ️ Save response: ${supabaseErrorMsg || 'Completed'}`;
      }

      alert(msg);
      this.parsedQuestions = [];
      this.renderParsedPreview();
      this.loadExistingQuestions();
    } catch (e) {
      console.error('Upload exception:', e);
      if (uploadBtn) {
        uploadBtn.disabled = false;
        uploadBtn.textContent = '🚀 Upload All Parsed MCQs to Database';
      }
      alert(`⚠️ Upload Notice: ${e.message || 'Operation completed with local caching.'}`);
    }
  }

  async loadExistingQuestions() {
    this.existingQuestions = await window.quizDataManager.getQuestions('All');
    
    // Update subject filter dropdown options
    const subjects = await window.quizDataManager.getSubjects();
    const filterSelect = document.getElementById('db-subject-filter');
    if (filterSelect) {
      filterSelect.innerHTML = `<option value="All">All Subjects (${this.existingQuestions.length})</option>` +
        subjects.map(s => `<option value="${s}">${s}</option>`).join('');
      filterSelect.value = this.currentSubjectFilter;
    }

    this.renderExistingQuestions();
  }

  renderExistingQuestions() {
    const container = document.getElementById('db-questions-list');
    const totalBadge = document.getElementById('db-total-count');

    if (!container) return;

    let filtered = this.existingQuestions;
    if (this.currentSubjectFilter !== 'All') {
      filtered = filtered.filter(q => q.subject.toLowerCase() === this.currentSubjectFilter.toLowerCase());
    }

    if (totalBadge) totalBadge.textContent = `${filtered.length} MCQs`;

    if (filtered.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 40px; color: var(--text-muted);">
          No questions found in database for selected subject.
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <table class="admin-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Subject</th>
            <th>Section</th>
            <th>Question</th>
            <th>Options</th>
            <th>Correct</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.slice(0, 100).map((q, idx) => `
            <tr>
              <td>${idx + 1}</td>
              <td><span class="chip-mini">${q.subject}</span></td>
              <td style="font-size: 0.85rem; color: var(--text-muted);">${q.sectionName}</td>
              <td style="max-width: 300px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                ${this.escapeHtml(q.question)}
              </td>
              <td>${q.options.length} options</td>
              <td><strong style="color: var(--accent-green);">Opt ${['A','B','C','D'][q.answer]}</strong></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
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

// Bootstrap Admin Portal
document.addEventListener('DOMContentLoaded', () => {
  window.adminPortal = new AdminPortal();
});
