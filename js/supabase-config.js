/**
 * Universal Quiz App - Supabase & Data Persistence Handler
 */
const RAW_KEY = typeof localStorage !== 'undefined' ? localStorage.getItem('quiz_supabase_key') : null;
const RAW_URL = typeof localStorage !== 'undefined' ? localStorage.getItem('quiz_supabase_url') : null;

if (RAW_KEY && !RAW_KEY.startsWith('eyJ')) {
  localStorage.removeItem('quiz_supabase_key');
}
if (RAW_URL && !RAW_URL.startsWith('http')) {
  localStorage.removeItem('quiz_supabase_url');
}

const VALID_URL = typeof localStorage !== 'undefined' ? localStorage.getItem('quiz_supabase_url') : null;
const VALID_KEY = typeof localStorage !== 'undefined' ? localStorage.getItem('quiz_supabase_key') : null;

const DEFAULT_SUPABASE_URL = (VALID_URL && VALID_URL.startsWith('http')) ? VALID_URL : 'https://qpxfaqkvdwxzuyazsnnl.supabase.co';
const DEFAULT_SUPABASE_KEY = (VALID_KEY && VALID_KEY.startsWith('eyJ')) ? VALID_KEY : 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFweGZhcWt2ZHd4enV5YXpzbm5sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU5MDAwNzYsImV4cCI6MjEwMTQ3NjA3Nn0.ie2GzwkjDIx4tG7cTY2pS1sd_vjZy6SBFjqRNxJHQ9A';

class QuizDataManager {
  constructor() {
    this.supabase = null;
    this.initSupabase(DEFAULT_SUPABASE_URL, DEFAULT_SUPABASE_KEY);
  }

  initSupabase(url, key) {
    const targetUrl = (url && url.startsWith('http')) ? url : DEFAULT_SUPABASE_URL;
    const targetKey = (key && key.startsWith('eyJ')) ? key : DEFAULT_SUPABASE_KEY;

    if (targetUrl && targetKey && window.supabase && typeof window.supabase.createClient === 'function') {
      try {
        this.supabase = window.supabase.createClient(targetUrl, targetKey);
        console.log('Supabase client initialized successfully.');
      } catch (e) {
        console.error('Failed to initialize Supabase client:', e);
        this.supabase = null;
      }
    }
  }

  saveConfig(url, key) {
    const validUrl = (url && url.trim().startsWith('http')) ? url.trim() : DEFAULT_SUPABASE_URL;
    const validKey = (key && key.trim().startsWith('eyJ')) ? key.trim() : DEFAULT_SUPABASE_KEY;

    localStorage.setItem('quiz_supabase_url', validUrl);
    localStorage.setItem('quiz_supabase_key', validKey);
    this.initSupabase(validUrl, validKey);
  }

  isSupabaseConnected() {
    if (!this.supabase && (window.supabase || window.supabaseClient)) {
      const lib = window.supabase || window.supabaseClient;
      if (lib && typeof lib.createClient === 'function') {
        const url = localStorage.getItem('quiz_supabase_url') || DEFAULT_SUPABASE_URL;
        const key = localStorage.getItem('quiz_supabase_key') || DEFAULT_SUPABASE_KEY;
        this.initSupabase(url, key);
      }
    }
    return this.supabase !== null;
  }

  // Get list of available subjects
  async getSubjects() {
    let subjectsSet = new Set();

    // 1. Always load bundled subjects from mcqsData if present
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

    // 3. Check Supabase if connected
    if (this.isSupabaseConnected()) {
      try {
        const { data, error } = await this.supabase
          .from('questions')
          .select('subject')
          .range(0, 5000);
        
        if (!error && data) {
          data.forEach(item => {
            if (item.subject && item.subject !== 'General') subjectsSet.add(item.subject);
          });
        }
      } catch (e) {
        console.warn('Error fetching subjects from Supabase:', e);
      }
    }

    return Array.from(subjectsSet);
  }

  // Fetch questions for a subject
  async getQuestions(subject = 'All') {
    let questions = [];

    // 1. Check local storage questions
    try {
      const localCustom = JSON.parse(localStorage.getItem('universal_mcqs') || '[]');
      questions = [...questions, ...localCustom];
    } catch (e) {
      console.warn('Error loading local custom questions:', e);
    }

    // 2. Check Supabase if available
    if (this.isSupabaseConnected()) {
      try {
        let query = this.supabase.from('questions').select('*').range(0, 5000);
        if (subject && subject !== 'All') {
          query = query.eq('subject', subject);
        }
        const { data, error } = await query;
        if (!error && data && data.length > 0) {
          // Normalize Supabase format to app question format
          const supabaseQuestions = data.map((q, idx) => ({
            id: q.id || (1000 + idx),
            subject: q.subject || 'Generative AI',
            sectionId: q.section_id || 1,
            sectionName: q.section || 'General',
            question: q.question,
            code: q.code || '',
            options: Array.isArray(q.options) ? q.options : JSON.parse(q.options || '[]'),
            answer: q.correct_index,
            explanation: q.explanation || ''
          }));
          
          questions = [...questions, ...supabaseQuestions];
        }
      } catch (e) {
        console.warn('Error fetching questions from Supabase:', e);
      }
    }

    // 3. Fallback: If no custom questions on this device, use bundled mcqsData
    if (questions.length === 0 && typeof mcqsData !== 'undefined' && Array.isArray(mcqsData)) {
      questions = mcqsData.map(q => ({
        ...q,
        subject: q.subject || 'Generative AI'
      }));
    }

    // Filter by subject if specified
    if (subject && subject !== 'All') {
      questions = questions.filter(q => q.subject.toLowerCase() === subject.toLowerCase());
    }

    // Ensure IDs are unique and sequential
    return questions.map((q, idx) => ({
      ...q,
      displayId: idx + 1
    }));
  }

  // Save new questions (bulk insert)
  async saveQuestions(newQuestions, onProgress = null) {
    let supabaseSuccess = false;
    let localSuccess = false;
    let supabaseErrorMsg = '';

    // 1. Save to Supabase if connected
    if (this.isSupabaseConnected()) {
      try {
        const payload = newQuestions.map(q => ({
          subject: q.subject || 'General',
          section: q.sectionName || 'General',
          question: q.question,
          code: q.code || '',
          options: q.options,
          correct_index: q.answer,
          explanation: q.explanation || ''
        }));

        // Insert in chunks of 50 to prevent size limits
        const chunkSize = 50;
        let hasError = false;

        for (let i = 0; i < payload.length; i += chunkSize) {
          if (onProgress) {
            onProgress(Math.min(i + chunkSize, payload.length), payload.length);
          }
          const chunk = payload.slice(i, i + chunkSize);
          const { error } = await this.supabase
            .from('questions')
            .insert(chunk);

          if (error) {
            console.error('Supabase save error:', error);
            supabaseErrorMsg = error.message || JSON.stringify(error);
            hasError = true;
            break;
          }
        }

        if (!hasError) {
          supabaseSuccess = true;
        }
      } catch (e) {
        console.error('Supabase exception:', e);
        supabaseErrorMsg = e.message || 'Supabase exception';
      }
    }

    // 2. Always backup/save to LocalStorage so app works instantly
    try {
      const existing = JSON.parse(localStorage.getItem('universal_mcqs') || '[]');
      const updated = [...existing, ...newQuestions];
      localStorage.setItem('universal_mcqs', JSON.stringify(updated));
      localSuccess = true;
    } catch (e) {
      console.error('LocalStorage save error:', e);
    }

    return { supabaseSuccess, localSuccess, supabaseErrorMsg };
  }

  // Clear questions for a subject
  async clearSubjectQuestions(subject) {
    if (this.isSupabaseConnected()) {
      try {
        if (!subject || subject.toLowerCase() === 'all') {
          await this.supabase.from('questions').delete().neq('id', -1);
        } else {
          await this.supabase.from('questions').delete().ilike('subject', subject);
        }
      } catch (e) {
        console.warn('Supabase delete error:', e);
      }
    }

    try {
      if (!subject || subject.toLowerCase() === 'all') {
        localStorage.removeItem('universal_mcqs');
      } else {
        const existing = JSON.parse(localStorage.getItem('universal_mcqs') || '[]');
        const filtered = existing.filter(q => q.subject.toLowerCase() !== subject.toLowerCase());
        localStorage.setItem('universal_mcqs', JSON.stringify(filtered));
      }
    } catch (e) {
      console.warn('LocalStorage clear error:', e);
    }
  }
}

// Global Singleton Data Manager
window.quizDataManager = new QuizDataManager();
