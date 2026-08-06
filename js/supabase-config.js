/**
 * Universal Quiz App - Local Data Persistence Handler (Supabase Disabled)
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

  // Fetch questions for a subject directly from bundled mcqsData & LocalStorage
  async getQuestions(subject = 'All') {
    let questions = [];

    // 1. Load bundled mcqsData
    if (typeof mcqsData !== 'undefined' && Array.isArray(mcqsData)) {
      questions = mcqsData.map(q => ({ ...q }));
    }

    // 2. Load LocalStorage custom questions if any
    try {
      const localCustom = JSON.parse(localStorage.getItem('universal_mcqs') || '[]');
      questions = [...questions, ...localCustom];
    } catch (e) {
      console.warn('Error loading local custom questions:', e);
    }

    // 3. Filter by subject if specified
    if (subject && subject !== 'All') {
      questions = questions.filter(q => (q.subject || '').toLowerCase() === subject.toLowerCase());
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
