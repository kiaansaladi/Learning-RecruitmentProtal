// Site configuration. Nothing in this file is secret.
//
// Demo mode (the default): leave SUPABASE_URL empty. Accounts, saved jobs, applications and resume files
// are stored only in this browser, and every page says so.
//
// Live mode: create the Supabase project, run supabase/migrations and supabase/seed.sql, then paste the
// project URL and its *publishable* (anon) key below. The publishable key is designed to be public;
// row-level security in the database decides what each signed-in user can read or write.
// Never put the service-role key or any AI provider key in this file.
export const CONFIG = {
  SITE_NAME: 'TEQFIN Careers',
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: '',
  // Set to true only after the `ai-career` Edge Function is deployed and its AI provider key is set as a
  // function secret. Until then the AI tools run a keyword analysis in the browser and are labelled
  // "AI not live yet".
  AI_LIVE: false,
  AI_DAILY_LIMIT: 20,
  RESUME_MAX_BYTES: 2 * 1024 * 1024,
  RESUME_TYPES: {
    'application/pdf': 'PDF',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word (.docx)',
    'text/plain': 'Text'
  }
};

export const isLive = () => Boolean(CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY);
