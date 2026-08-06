/**
 * Universal Quiz App - Local Data Persistence Handler (Offline-First)
 */

class QuizDataManager {
  constructor() {
    this.supabase = null;
  }

  isSupabaseConnected() {
    return false;
  }

  saveConfig() {
    // Supabase disabled
  }

  // Get list of available subjects directly from bundled mcqsData & LocalStorage
  async getSubjects() {
    let subjectsSet = new Set();

    // 1. Load bundled subjects from mcqsData
    if (typeof mcqsData !== 'undefined' && Array.isArray(mcqsData)) {
      mcqsData.forEach(q => {
        if (q.subject && q.subject !== 'General') subjectsSet.add(q.subject);
      });
    }

    // 2. Check LocalStorage custom questions
    try {
      const localQuestions = JSON.parse(localStorage.getItem('universal_mcqs') || '[]');
      localQuestions.forEach(q => {
        if (q.subject && q.subject !== 'General') subjectsSet.add(q.subject);
      });
    } catch (e) {
      console.warn('Error reading local questions:', e);
    }

    return Array.from(subjectsSet);
  }

  // Fetch questions for a subject directly from bundled mcqsData & LocalStorage without duplication
  async getQuestions(subject = 'All') {
    let questions = [];

    // 1. Load bundled mcqsData
    if (typeof mcqsData !== 'undefined' && Array.isArray(mcqsData)) {
      questions = mcqsData.map(q => ({ ...q }));
    }

    // 2. Load LocalStorage custom questions if any, avoiding duplicate questions
    try {
      const localCustom = JSON.parse(localStorage.getItem('universal_mcqs') || '[]');
      const existingTexts = new Set(questions.map(q => (q.question || '').trim().toLowerCase()));
      
      localCustom.forEach(q => {
        const qText = (q.question || '').trim().toLowerCase();
        if (qText && !existingTexts.has(qText)) {
          existingTexts.add(qText);
          questions.push(q);
        }
      });
    } catch (e) {
      console.warn('Error loading local custom questions:', e);
    }

    // 3. Filter strictly by subject
    if (subject && subject !== 'All') {
      const targetSubj = subject.toLowerCase().trim();
      questions = questions.filter(q => (q.subject || '').toLowerCase().trim() === targetSubj);
    }

    // Ensure IDs are unique and sequential
    return questions.map((q, idx) => ({
      ...q,
      displayId: idx + 1
    }));
  }

  // Save new questions locally
  async saveQuestions(newQuestions, onProgress = null) {
    try {
      const existing = JSON.parse(localStorage.getItem('universal_mcqs') || '[]');
      const combined = [...existing, ...newQuestions];
      localStorage.setItem('universal_mcqs', JSON.stringify(combined));
      if (typeof onProgress === 'function') onProgress(100);
      return { success: true, count: newQuestions.length };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }
}

// Global Singleton
if (typeof window !== 'undefined') {
  window.quizDataManager = new QuizDataManager();
}
