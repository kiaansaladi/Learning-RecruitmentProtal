// Demo backend: same interface as the Supabase backend, but everything lives in this browser
// (localStorage for records, IndexedDB for resume files). Used until a Supabase project is connected.
// Passwords are never stored in plain text: they are hashed with PBKDF2 (SHA-256, 210,000 rounds).
import { JOBS } from '../data/jobs.js';
import { COMPANIES } from '../data/companies.js';
import { checkResumeFile, readTextIfPlain, safeFileName } from '../lib/files.js';

const K = { users: 'tq.users', session: 'tq.session', apps: 'tq.applications', reset: 'tq.reset' };
const userKey = id => 'tq.user.' + id;
// Falls back to memory when storage is blocked (private mode, sandboxed previews).
const mem = new Map();
const read = (k, d) => {
  let raw = mem.get(k) ?? null;
  try { raw = localStorage.getItem(k) ?? raw; } catch { /* use memory */ }
  try { return JSON.parse(raw) ?? d; } catch { return d; }
};
const write = (k, v) => { const raw = JSON.stringify(v); mem.set(k, raw); try { localStorage.setItem(k, raw); } catch { /* memory only */ } };
const remove = k => { mem.delete(k); try { localStorage.removeItem(k); } catch { /* ignore */ } };
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const now = () => new Date().toISOString();

class AuthError extends Error {}

async function hash(password, saltB64) {
  const salt = saltB64 ? Uint8Array.from(atob(saltB64), c => c.charCodeAt(0)) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 210000, hash: 'SHA-256' }, key, 256);
  const b64 = a => btoa(String.fromCharCode(...new Uint8Array(a)));
  return { salt: b64(salt), hash: b64(bits) };
}

// --- IndexedDB for resume files ---
let dbp;
function db() {
  if (!dbp) dbp = new Promise((res, rej) => {
    const r = indexedDB.open('tq-files', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('files');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  return dbp;
}
const memFiles = new Map();
const memStore = { put: (v, k) => (memFiles.set(k, v), {}), get: k => ({ result: memFiles.get(k) }), delete: k => (memFiles.delete(k), {}) };
async function idb(mode, fn) {
  let d;
  try { d = await db(); } catch { const r = fn(memStore); return r && r.result; }
  return new Promise((res, rej) => {
    const tx = d.transaction('files', mode); const st = tx.objectStore('files');
    const r = fn(st); tx.oncomplete = () => res(r && r.result); tx.onerror = () => rej(tx.error);
  });
}

const listeners = new Set();
function emit() { const u = currentUser(); listeners.forEach(cb => cb(u)); }

function currentUser() {
  const s = read(K.session, null); if (!s) return null;
  const u = read(K.users, []).find(x => x.id === s.userId);
  if (!u) return null;
  return { id: u.id, email: u.email, name: u.name, email_confirmed: true, role: u.role || 'seeker' };
}
function requireUser() { const u = currentUser(); if (!u) throw new AuthError('Please log in first.'); return u; }
function data(id) {
  return read(userKey(id), { profile: {}, saved: [], matches: [] });
}
function saveData(id, d) { write(userKey(id), d); }

export const demoBackend = {
  mode: 'demo',
  async init() {},
  onAuthChange(cb) { listeners.add(cb); return () => listeners.delete(cb); },
  currentUser,

  async signUp({ name, email, password }) {
    email = email.toLowerCase();
    const users = read(K.users, []);
    if (users.some(u => u.email === email)) throw new AuthError('An account with this email already exists. Try logging in instead.');
    const h = await hash(password);
    const u = { id: uid(), name, email, salt: h.salt, hash: h.hash, role: 'seeker', created_at: now() };
    users.push(u); write(K.users, users);
    saveData(u.id, { profile: { full_name: name, email, skills: [], created_at: now() }, saved: [], matches: [] });
    write(K.session, { userId: u.id }); emit();
    return { user: currentUser(), needsConfirm: false };
  },

  async signIn({ email, password }) {
    const u = read(K.users, []).find(x => x.email === email.toLowerCase());
    const h = u ? await hash(password, u.salt) : await hash(password); // same work either way
    if (!u || h.hash !== u.hash) throw new AuthError('Email or password is incorrect.');
    write(K.session, { userId: u.id }); emit();
    return currentUser();
  },

  async signOut() { remove(K.session); emit(); },

  // Demo mode cannot send email, so the reset code is shown on screen instead. The live backend emails a link.
  async requestPasswordReset(email) {
    const u = read(K.users, []).find(x => x.email === email.toLowerCase());
    if (!u) return { sent: true };
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
    write(K.reset, { email: u.email, code, expires: Date.now() + 15 * 60000 });
    return { sent: true, demoCode: code };
  },

  async resetPasswordWithCode({ email, code, password }) {
    const r = read(K.reset, null);
    if (!r || r.email !== email.toLowerCase() || r.code !== code || Date.now() > r.expires) throw new AuthError('That reset code is wrong or has expired. Request a new one.');
    const users = read(K.users, []); const u = users.find(x => x.email === r.email);
    const h = await hash(password); u.salt = h.salt; u.hash = h.hash; write(K.users, users);
    remove(K.reset);
    write(K.session, { userId: u.id }); emit();
  },

  async updatePassword(password) {
    const me = requireUser(); const users = read(K.users, []); const u = users.find(x => x.id === me.id);
    const h = await hash(password); u.salt = h.salt; u.hash = h.hash; write(K.users, users);
  },

  // --- profile ---
  async getProfile() { const u = requireUser(); return { ...data(u.id).profile, email: u.email }; },
  async updateProfile(patch) {
    const u = requireUser(); const d = data(u.id);
    const allowed = ['full_name', 'phone', 'headline', 'location', 'skills', 'education', 'experience_years', 'target_role', 'resume_text', 'visa_status', 'linkedin'];
    for (const k of allowed) if (k in patch) d.profile[k] = patch[k];
    d.profile.updated_at = now(); saveData(u.id, d);
    if (patch.full_name) { const users = read(K.users, []); const x = users.find(y => y.id === u.id); x.name = patch.full_name; write(K.users, users); emit(); }
    return d.profile;
  },

  async uploadResume(file) {
    const u = requireUser();
    const chk = await checkResumeFile(file); if (!chk.ok) throw new Error(chk.error);
    const path = `${u.id}/${uid()}`;
    await idb('readwrite', st => st.put({ blob: file, mime: chk.mime, name: safeFileName(file.name) }, path));
    const d = data(u.id);
    if (d.profile.resume_path) await idb('readwrite', st => st.delete(d.profile.resume_path)).catch(() => {});
    d.profile.resume_path = path; d.profile.resume_name = safeFileName(file.name); d.profile.resume_size = file.size; d.profile.resume_uploaded_at = now();
    const text = await readTextIfPlain(file, chk.mime); if (text) d.profile.resume_text = text;
    saveData(u.id, d);
    return d.profile;
  },

  async resumeUrl(path) {
    const rec = await idb('readonly', st => st.get(path));
    return rec ? URL.createObjectURL(new Blob([rec.blob], { type: rec.mime })) : null;
  },

  async deleteResume() {
    const u = requireUser(); const d = data(u.id);
    if (d.profile.resume_path) await idb('readwrite', st => st.delete(d.profile.resume_path)).catch(() => {});
    delete d.profile.resume_path; delete d.profile.resume_name; delete d.profile.resume_size; delete d.profile.resume_uploaded_at;
    saveData(u.id, d);
  },

  // --- jobs and companies (demo data) ---
  async listJobs() { return JOBS; },
  async listCompanies() { return COMPANIES; },

  // --- saved jobs ---
  async listSaved() { const u = requireUser(); return data(u.id).saved; },
  async saveJob(jobId) {
    const u = requireUser(); const d = data(u.id);
    if (!d.saved.some(s => s.job_id === jobId)) d.saved.unshift({ job_id: jobId, created_at: now() });
    saveData(u.id, d);
  },
  async unsaveJob(jobId) { const u = requireUser(); const d = data(u.id); d.saved = d.saved.filter(s => s.job_id !== jobId); saveData(u.id, d); },

  // --- applications ---
  async listApplications() { const u = requireUser(); return read(K.apps, []).filter(a => a.user_id === u.id); },
  async createApplication(input, file) {
    const u = requireUser();
    const apps = read(K.apps, []);
    if (apps.some(a => a.user_id === u.id && a.job_id === input.job_id)) throw new Error('You have already applied for this job.');
    let resume_path = input.use_profile_resume ? data(u.id).profile.resume_path : null;
    let resume_name = input.use_profile_resume ? data(u.id).profile.resume_name : null;
    if (file) {
      const chk = await checkResumeFile(file); if (!chk.ok) throw new Error(chk.error);
      resume_path = `${u.id}/app-${uid()}`; resume_name = safeFileName(file.name);
      await idb('readwrite', st => st.put({ blob: file, mime: chk.mime, name: resume_name }, resume_path));
    }
    if (!resume_path) throw new Error('Please attach a resume.');
    const a = { id: uid(), user_id: u.id, job_id: input.job_id, full_name: input.full_name, email: input.email, phone: input.phone,
      cover_letter: input.cover_letter || '', visa_status: input.visa_status || '', notice_period: input.notice_period || '',
      resume_path, resume_name, status: 'pending', created_at: now(), updated_at: now() };
    apps.unshift(a); write(K.apps, apps);
    return a;
  },

  // --- AI / match results ---
  async listMatches() { const u = requireUser(); return data(u.id).matches || []; },
  async saveMatch(m) {
    const u = requireUser(); const d = data(u.id);
    d.matches = [{ id: uid(), created_at: now(), ...m }, ...(d.matches || []).filter(x => !(x.tool === m.tool && x.job_id && x.job_id === m.job_id))].slice(0, 30);
    saveData(u.id, d);
  },
  async clearAiHistory() { const u = requireUser(); const d = data(u.id); d.matches = []; saveData(u.id, d); },

  // --- recruiter review (demo: any account can switch itself to the recruiter role, clearly labelled) ---
  isRecruiter() { const u = currentUser(); return !!u && u.role === 'recruiter'; },
  async setDemoRole(role) {
    const me = requireUser(); const users = read(K.users, []); users.find(x => x.id === me.id).role = role; write(K.users, users); emit();
  },
  async listAllApplications() { if (!this.isRecruiter()) throw new Error('Recruiter access only.'); return read(K.apps, []); },
  async setApplicationStatus(id, status) {
    if (!this.isRecruiter()) throw new Error('Recruiter access only.');
    const apps = read(K.apps, []); const a = apps.find(x => x.id === id); if (!a) throw new Error('Application not found.');
    a.status = status; a.updated_at = now(); write(K.apps, apps);
  }
};
