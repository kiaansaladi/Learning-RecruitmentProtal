// App-wide state on top of whichever backend is active. Views call these helpers instead of
// talking to a backend directly, so switching from demo mode to Supabase needs no view changes.
import { isLive } from '../config.js';
import { demoBackend } from './demo-backend.js';
import { supabaseBackend } from './supabase-backend.js';
import { CATEGORIES } from '../data/jobs.js';

export const api = isLive() ? supabaseBackend : demoBackend;

const state = { jobs: [], companies: [], jobById: new Map(), companyById: new Map(), saved: new Set(), applied: new Map(), ready: false };

export async function initStore() {
  try { await api.init(); }
  catch (e) { console.error(e); throw new Error('Could not connect to the database. Please refresh the page.'); }
  const [jobs, companies] = await Promise.all([api.listJobs(), api.listCompanies()]);
  state.companies = companies;
  state.companyById = new Map(companies.map(c => [c.id, c]));
  state.jobs = jobs.map(j => ({ ...j, company: state.companyById.get(j.company_id) }));
  state.jobById = new Map(state.jobs.map(j => [j.id, j]));
  await refreshUserData();
  api.onAuthChange(() => refreshUserData().then(() => window.dispatchEvent(new Event('auth-changed'))));
  state.ready = true;
}

export async function refreshUserData() {
  state.saved = new Set(); state.applied = new Map();
  if (!api.currentUser()) return;
  try {
    const [saved, apps] = await Promise.all([api.listSaved(), api.listApplications()]);
    state.saved = new Set(saved.map(s => s.job_id));
    state.applied = new Map(apps.map(a => [a.job_id, a]));
  } catch (e) { console.warn('Could not load account data', e); }
}

export const jobs = () => state.jobs;
export const companies = () => state.companies;
export const job = id => state.jobById.get(id);
export const company = id => state.companyById.get(id);
export const jobsByCompany = id => state.jobs.filter(j => j.company_id === id);
export const isSaved = id => state.saved.has(id);
export const application = id => state.applied.get(id);
export const user = () => api.currentUser();
export const categoryName = id => (CATEGORIES.find(c => c.id === id) || {}).name || id;

export async function toggleSave(jobId) {
  if (state.saved.has(jobId)) { await api.unsaveJob(jobId); state.saved.delete(jobId); return false; }
  await api.saveJob(jobId); state.saved.add(jobId); return true;
}

export async function apply(input, file) {
  const a = await api.createApplication(input, file);
  state.applied.set(a.job_id, a);
  return a;
}
