// Live backend on Supabase: Auth for accounts, Postgres (with row-level security) for data,
// and a private Storage bucket for resumes. Only the publishable key is used here; the database
// policies in supabase/migrations decide what each signed-in user may read or change.
import { CONFIG } from '../config.js';
import { checkResumeFile, readTextIfPlain, safeFileName } from '../lib/files.js';

let sb = null;
let user = null;
let role = 'seeker';
const listeners = new Set();

function loadScript(src) {
  return new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Could not load ' + src));
    document.head.appendChild(s);
  });
}

function shape(u) {
  if (!u) return null;
  return { id: u.id, email: u.email, name: u.user_metadata?.full_name || u.email, email_confirmed: !!u.email_confirmed_at, role };
}

async function refreshRole() {
  if (!user) { role = 'seeker'; return; }
  const { data } = await sb.from('profiles').select('role').eq('id', user.id).maybeSingle();
  role = data?.role || 'seeker';
}

function fail(error, fallback) {
  if (!error) return;
  if (error.code === '23505') throw new Error('You have already applied for this job.');
  const msg = error.message || fallback || 'Something went wrong. Please try again.';
  throw new Error(msg);
}

function requireUser() { if (!user) throw new Error('Please log in first.'); return user; }
const ext = mime => ({ 'application/pdf': 'pdf', 'text/plain': 'txt' }[mime] || 'docx');

export const supabaseBackend = {
  mode: 'live',
  recovery: false,

  async init() {
    if (!window.supabase) await loadScript(new URL('../../vendor/supabase.umd.js', import.meta.url).href);
    sb = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, { auth: { persistSession: true, detectSessionInUrl: true, flowType: 'pkce' } });
    const { data } = await sb.auth.getSession();
    user = data.session?.user || null;
    await refreshRole();
    sb.auth.onAuthStateChange(async (event, session) => {
      user = session?.user || null;
      if (event === 'PASSWORD_RECOVERY') { this.recovery = true; location.hash = '#/reset'; }
      await refreshRole();
      listeners.forEach(cb => cb(shape(user)));
    });
  },
  onAuthChange(cb) { listeners.add(cb); return () => listeners.delete(cb); },
  currentUser() { return shape(user); },

  async signUp({ name, email, password }) {
    const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name: name }, emailRedirectTo: location.origin + location.pathname + '#/account' } });
    fail(error);
    return { user: shape(data.user), needsConfirm: !data.session };
  },
  async signIn({ email, password }) {
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message === 'Invalid login credentials' ? 'Email or password is incorrect.' : error.message);
    user = data.user; await refreshRole();
    return shape(user);
  },
  async signOut() { await sb.auth.signOut(); },
  async requestPasswordReset(email) {
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname + '#/reset' });
    fail(error); return { sent: true };
  },
  async updatePassword(password) {
    const { error } = await sb.auth.updateUser({ password }); fail(error); this.recovery = false;
  },

  async getProfile() {
    const u = requireUser();
    const { data, error } = await sb.from('profiles').select('*').eq('id', u.id).single(); fail(error);
    return { ...data, email: u.email };
  },
  async updateProfile(patch) {
    const u = requireUser();
    const allowed = ['full_name', 'phone', 'headline', 'location', 'skills', 'education', 'experience_years', 'target_role', 'resume_text', 'visa_status', 'linkedin'];
    const row = {}; for (const k of allowed) if (k in patch) row[k] = patch[k];
    const { data, error } = await sb.from('profiles').update(row).eq('id', u.id).select().single(); fail(error);
    if (patch.full_name) await sb.auth.updateUser({ data: { full_name: patch.full_name } });
    return data;
  },

  async uploadResume(file) {
    const u = requireUser();
    const chk = await checkResumeFile(file); if (!chk.ok) throw new Error(chk.error);
    const path = `${u.id}/${crypto.randomUUID()}.${ext(chk.mime)}`;
    const up = await sb.storage.from('resumes').upload(path, file, { contentType: chk.mime, upsert: false }); fail(up.error, 'Upload failed.');
    const old = (await this.getProfile()).resume_path;
    const text = await readTextIfPlain(file, chk.mime);
    const { data, error } = await sb.from('profiles').update({ resume_path: path, resume_name: safeFileName(file.name), resume_size: file.size, resume_uploaded_at: new Date().toISOString(), ...(text ? { resume_text: text } : {}) }).eq('id', u.id).select().single();
    fail(error);
    if (old) await sb.storage.from('resumes').remove([old]);
    return data;
  },
  async resumeUrl(path) {
    // Short-lived signed link; the bucket itself is private.
    const { data, error } = await sb.storage.from('resumes').createSignedUrl(path, 60); fail(error); return data.signedUrl;
  },
  async deleteResume() {
    const u = requireUser(); const p = (await this.getProfile()).resume_path;
    if (p) await sb.storage.from('resumes').remove([p]);
    const { error } = await sb.from('profiles').update({ resume_path: null, resume_name: null, resume_size: null, resume_uploaded_at: null }).eq('id', u.id); fail(error);
  },

  async listJobs() {
    const { data, error } = await sb.from('jobs').select('*').eq('is_active', true).order('posted_at', { ascending: false }); fail(error);
    return data.map(j => ({ ...j, days_ago: Math.round((Date.now() - new Date(j.posted_at).getTime()) / 86400000) }));
  },
  async listCompanies() { const { data, error } = await sb.from('companies').select('*').order('name'); fail(error); return data; },

  async listSaved() { requireUser(); const { data, error } = await sb.from('saved_jobs').select('job_id, created_at').order('created_at', { ascending: false }); fail(error); return data; },
  async saveJob(jobId) { const u = requireUser(); const { error } = await sb.from('saved_jobs').upsert({ user_id: u.id, job_id: jobId }, { onConflict: 'user_id,job_id', ignoreDuplicates: true }); fail(error); },
  async unsaveJob(jobId) { const u = requireUser(); const { error } = await sb.from('saved_jobs').delete().eq('user_id', u.id).eq('job_id', jobId); fail(error); },

  async listApplications() { const u = requireUser(); const { data, error } = await sb.from('applications').select('*').eq('user_id', u.id).order('created_at', { ascending: false }); fail(error); return data; },
  async createApplication(input, file) {
    const u = requireUser();
    let resume_path = null, resume_name = null;
    if (input.use_profile_resume) { const p = await this.getProfile(); resume_path = p.resume_path; resume_name = p.resume_name; }
    if (file) {
      const chk = await checkResumeFile(file); if (!chk.ok) throw new Error(chk.error);
      resume_path = `${u.id}/app-${crypto.randomUUID()}.${ext(chk.mime)}`; resume_name = safeFileName(file.name);
      const up = await sb.storage.from('resumes').upload(resume_path, file, { contentType: chk.mime }); fail(up.error, 'Upload failed.');
    }
    if (!resume_path) throw new Error('Please attach a resume.');
    const row = { user_id: u.id, job_id: input.job_id, full_name: input.full_name, email: input.email, phone: input.phone,
      cover_letter: input.cover_letter || '', visa_status: input.visa_status || '', notice_period: input.notice_period || '', resume_path, resume_name };
    const { data, error } = await sb.from('applications').insert(row).select().single();
    if (error && file) await sb.storage.from('resumes').remove([resume_path]);
    fail(error);
    return data;
  },

  async listMatches() { requireUser(); const { data, error } = await sb.from('ai_results').select('*').order('created_at', { ascending: false }).limit(30); fail(error); return data.map(r => ({ ...r.payload, id: r.id, created_at: r.created_at })); },
  async saveMatch(m) { const u = requireUser(); const { error } = await sb.from('ai_results').insert({ user_id: u.id, tool: m.tool, job_id: m.job_id || null, score: m.score ?? null, source: m.source, payload: m }); fail(error); },
  async clearAiHistory() { const u = requireUser(); const { error } = await sb.from('ai_results').delete().eq('user_id', u.id); fail(error); },

  // Calls the server-side AI function with the user's own sign-in token.
  async callAi(tool, input) {
    requireUser();
    const { data, error } = await sb.functions.invoke('ai-career', { body: { tool, input } });
    if (error) {
      let msg = 'The AI service could not answer. Please try again.';
      try { const b = await error.context.json(); if (b?.error) msg = b.error; } catch {}
      throw new Error(msg);
    }
    return data;
  },

  isRecruiter() { return role === 'recruiter'; },
  async listAllApplications() { const { data, error } = await sb.from('applications').select('*').order('created_at', { ascending: false }); fail(error); return data; },
  async setApplicationStatus(id, status) { const { error } = await sb.from('applications').update({ status }).eq('id', id); fail(error); }
};
