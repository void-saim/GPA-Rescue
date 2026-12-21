/**
 * GPA Rescue - Offline Local Data Persistence Handler
 * Uses the local Python backend (data/custom_mcqs.json) when running via app.py,
 * and falls back gracefully to browser LocalStorage when opened statically.
 */

class QuizDataManager {
  constructor() {
    this.apiAvailable = null; // null = unchecked, true/false = probed
  }

  async checkLocalApi() {
    if (this.apiAvailable !== null) return this.apiAvailable;
    if (typeof window === 'undefined' || !window.location.protocol.startsWith('http')) {
      this.apiAvailable = false;
      return false;
    }
    try {
      const resp = await fetch('/api/health', { cache: 'no-store' });
      this.apiAvailable = resp.ok;
    } catch (e) {
      this.apiAvailable = false;
    }
    return this.apiAvailable;
  }

  isSupabaseConnected() {
    return false;
  }

  saveConfig() {
    // Cloud sync intentionally disabled (100% offline app)
  }

  async _loadCustomQuestions() {
    const useApi = await this.checkLocalApi();
    if (useApi) {
      try {
        const resp = await fetch('/api/custom-questions', { cache: 'no-store' });
        if (resp.ok) {
          const data = await resp.json();
          if (Array.isArray(data.questions)) return data.questions;
        }
      } catch (e) {
        console.warn('Local API read fallback to LocalStorage:', e);
      }
    }

    try {
      const local = JSON.parse(localStorage.getItem('universal_mcqs') || '[]');
      return Array.isArray(local) ? local : [];
    } catch (e) {
      console.warn('Error reading local questions:', e);
      return [];
    }
  }

  async getSubjects() {
    const subjectsSet = new Set();

    if (typeof mcqsData !== 'undefined' && Array.isArray(mcqsData)) {
      mcqsData.forEach(q => {
        if (q.subject && q.subject !== 'General') subjectsSet.add(q.subject);
      });
    }

    const customQuestions = await this._loadCustomQuestions();
    customQuestions.forEach(q => {
      if (q.subject && q.subject !== 'General') subjectsSet.add(q.subject);
    });

    return Array.from(subjectsSet);
  }

  async getQuestions(subject = 'All') {
    let questions = [];

    if (typeof mcqsData !== 'undefined' && Array.isArray(mcqsData)) {
      questions = mcqsData.map(q => ({ ...q }));
    }

    const customQuestions = await this._loadCustomQuestions();
    const existingKeys = new Set(
      questions.map(q => `${(q.subject || '').trim().toLowerCase()}::${(q.question || '').trim().toLowerCase()}`)
    );

    customQuestions.forEach(q => {
      const key = `${(q.subject || '').trim().toLowerCase()}::${(q.question || '').trim().toLowerCase()}`;
      if ((q.question || '').trim() && !existingKeys.has(key)) {
        existingKeys.add(key);
        questions.push(q);
      }
    });

    if (subject && subject !== 'All') {
      const targetSubj = subject.toLowerCase().trim();
      questions = questions.filter(q => (q.subject || '').toLowerCase().trim() === targetSubj);
    }

    return questions.map((q, idx) => ({
      ...q,
      displayId: idx + 1
    }));
  }

  async saveQuestions(newQuestions, onProgress = null) {
    const useApi = await this.checkLocalApi();
    if (useApi) {
      try {
        const resp = await fetch('/api/save-questions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ questions: newQuestions })
        });
        const data = await resp.json();
        if (resp.ok && data.success) {
          if (typeof onProgress === 'function') onProgress(newQuestions.length, newQuestions.length);
          return {
            success: true,
            localSuccess: true,
            supabaseSuccess: false,
            backend: 'python-file',
            count: data.count,
            duplicatesSkipped: data.duplicatesSkipped || 0
          };
        }
      } catch (e) {
        console.warn('Local API save fallback to LocalStorage:', e);
      }
    }

    try {
      const existing = JSON.parse(localStorage.getItem('universal_mcqs') || '[]');
      const existingKeys = new Set(
        existing.map(q => `${(q.subject || '').trim().toLowerCase()}::${(q.question || '').trim().toLowerCase()}`)
      );

      const added = [];
      newQuestions.forEach(q => {
        const key = `${(q.subject || '').trim().toLowerCase()}::${(q.question || '').trim().toLowerCase()}`;
        if (!existingKeys.has(key)) {
          existingKeys.add(key);
          added.push(q);
        }
      });

      localStorage.setItem('universal_mcqs', JSON.stringify([...existing, ...added]));
      if (typeof onProgress === 'function') onProgress(newQuestions.length, newQuestions.length);
      return {
        success: true,
        localSuccess: true,
        supabaseSuccess: false,
        backend: 'localStorage',
        count: added.length,
        duplicatesSkipped: newQuestions.length - added.length
      };
    } catch (e) {
      return {
        success: false,
        localSuccess: false,
        supabaseSuccess: false,
        supabaseErrorMsg: e.message,
        error: e.message
      };
    }
  }

  async clearSubjectQuestions(subject = 'All') {
    const useApi = await this.checkLocalApi();
    if (useApi) {
      try {
        const resp = await fetch('/api/clear-subject', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subject: subject || 'All' })
        });
        if (resp.ok) return { success: true };
      } catch (e) {
        console.warn('Local API clear fallback to LocalStorage:', e);
      }
    }

    try {
      if (!subject || subject === 'All') {
        localStorage.removeItem('universal_mcqs');
        return { success: true };
      }
      const target = subject.trim().toLowerCase();
      const existing = JSON.parse(localStorage.getItem('universal_mcqs') || '[]');
      const remaining = existing.filter(q => (q.subject || '').trim().toLowerCase() !== target);
      localStorage.setItem('universal_mcqs', JSON.stringify(remaining));
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }
}

if (typeof window !== 'undefined') {
  window.quizDataManager = new QuizDataManager();
}
