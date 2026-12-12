import { html, setHTML, toast, busy, formData, fieldError, clearErrors, EMAIL_RE, fmtDate, ago, salary, spinner } from '../lib/dom.js';
import { icon, jobCard, notice, statusLabel, STATUS, logoTile, sourceBadge, bar } from '../lib/ui.js';
import { api, user, job, jobs, refreshUserData, apply as submitApplication, application } from '../services/store.js';
import { matchJob, recommendCerts } from '../services/analysis.js';
import { go } from '../lib/router.js';
import { checkResumeFile } from '../lib/files.js';

const VISA_OPTIONS = ['UAE residence visa (transferable)', 'UAE Golden Visa', 'Need visa sponsorship', 'GCC national', 'On a visit visa (cannot work yet)', 'Other'];

const tabs = active => html`<nav class="dash-nav" aria-label="Account">${[['account', 'Dashboard'], ['account/profile', 'Profile and resume'], ['account/saved', 'Saved jobs'], ['account/applications', 'Applications'], ['account/ai', 'AI results']]
  .map(([p, l]) => html`<a href="#/${p}" ${p === active ? html`aria-current="page"` : ''}>${l}</a>`)}${api.isRecruiter() ? html`<a href="#/recruiter" ${active === 'recruiter' ? html`aria-current="page"` : ''}>Recruiter review</a>` : ''}</nav>`;

function completeness(p) {
  const checks = [['Name', p.full_name], ['Phone', p.phone], ['Location', p.location], ['Target role', p.target_role], ['Skills', (p.skills || []).length], ['Experience', p.experience_years !== undefined && p.experience_years !== null && p.experience_years !== ''], ['Education', p.education], ['Resume file', p.resume_path], ['Resume text', p.resume_text]];
  const done = checks.filter(c => c[1]).length;
  return { pct: Math.round(100 * done / checks.length), missing: checks.filter(c => !c[1]).map(c => c[0]) };
}

async function resumeLink(path, name) {
  try { const url = await api.resumeUrl(path); if (url) window.open(url, '_blank', 'noopener'); else toast('That file could not be found.', 'error'); }
  catch (e) { toast(e.message, 'error'); }
}

export async function dashboard(app) {
  setHTML(app, html`<div class="wrap page">${spinner('Loading your dashboard')}</div>`);
  await refreshUserData();
  const [p, apps, saved, matches] = await Promise.all([api.getProfile(), api.listApplications(), api.listSaved(), api.listMatches()]);
  const u = user(); const c = completeness(p);
  const counts = Object.fromEntries(Object.keys(STATUS).map(s => [s, apps.filter(a => a.status === s).length]));
  const appliedIds = new Set(apps.map(a => a.job_id));
  const recJobs = (p.skills?.length || p.resume_text)
    ? jobs().filter(j => !appliedIds.has(j.id)).map(j => ({ j, s: matchJob(p, j).score })).sort((a, b) => b.s - a.s).slice(0, 4)
    : [];
  const recCerts = recommendCerts(p, p.target_role).items.slice(0, 3);
  const lastMatches = matches.filter(m => m.tool === 'match').slice(0, 4);

  setHTML(app, html`<div class="wrap page">
    <div class="page-head row between"><div><span class="kicker">My account</span><h1>Hello, ${(p.full_name || u.name || '').split(' ')[0] || 'there'}</h1><p>Everything here reflects what you have actually done on the site.</p></div><a class="btn btn-blue" href="#/jobs">Find jobs</a></div>
    ${tabs('account')}
    ${!u.email_confirmed ? notice('warn', 'Please confirm your email address. Check your inbox for the link.') : ''}
    <div class="grid g4" style="margin-bottom:20px">
      <a class="card stat-tile" style="text-decoration:none;color:inherit" href="#/account/applications"><b>${apps.length}</b><span>Applications</span></a>
      <a class="card stat-tile" style="text-decoration:none;color:inherit" href="#/account/saved"><b>${saved.length}</b><span>Saved jobs</span></a>
      <a class="card stat-tile" style="text-decoration:none;color:inherit" href="#/account/applications"><b>${counts.interview + counts.shortlisted}</b><span>Shortlisted or interview</span></a>
      <a class="card stat-tile" style="text-decoration:none;color:inherit" href="#/account/profile"><b>${c.pct}%</b><span>Profile complete</span></a>
    </div>
    <div class="layout-r">
      <div class="stack">
        <section class="card" aria-labelledby="appsH">
          <div class="row between"><h2 id="appsH" style="font-size:1.15rem;margin:0">Applications</h2><a class="small" href="#/account/applications">View all</a></div>
          <div class="row small" style="margin:10px 0 4px">${Object.entries(STATUS).map(([k, l]) => html`<span class="status st-${k}">${l}: ${counts[k]}</span>`)}</div>
          ${apps.length ? html`<div class="list">${apps.slice(0, 5).map(a => { const j = job(a.job_id); return html`<div class="list-item">${logoTile(j?.company)}<div class="grow"><a href="#/job/${a.job_id}"><b>${j?.title || 'Job removed'}</b></a><div class="small muted">${j?.company?.name} · Applied ${ago(a.created_at.slice(0, 10)).toLowerCase()}</div></div>${statusLabel(a.status)}</div>`; })}</div>`
            : html`<div class="empty"><b>No applications yet</b><p>When you apply for a job it appears here with its status.</p><a class="btn btn-ghost" href="#/jobs">Browse jobs</a></div>`}
        </section>
        <section class="card" aria-labelledby="savedH">
          <div class="row between"><h2 id="savedH" style="font-size:1.15rem;margin:0">Saved jobs</h2><a class="small" href="#/account/saved">View all</a></div>
          ${saved.length ? html`<div class="list">${saved.slice(0, 4).map(s => { const j = job(s.job_id); if (!j) return ''; return html`<div class="list-item">${logoTile(j.company)}<div class="grow"><a href="#/job/${j.id}"><b>${j.title}</b></a><div class="small muted">${j.company?.name} · ${salary(j)}</div></div>${application(j.id) ? html`<span class="pill pill-green">Applied</span>` : html`<a class="btn btn-sm btn-blue" href="#/apply/${j.id}">Apply</a>`}</div>`; })}</div>`
            : html`<div class="empty"><b>No saved jobs</b><p>Use the bookmark button on any job to save it for later.</p></div>`}
        </section>
        <section class="card" aria-labelledby="recH">
          <h2 id="recH" style="font-size:1.15rem">Recommended jobs</h2>
          ${recJobs.length ? html`<p class="small muted">Based on the skills in your profile and resume. ${sourceBadge('keyword')}</p><div class="list">${recJobs.map(({ j, s }) => html`<div class="list-item">${logoTile(j.company)}<div class="grow"><a href="#/job/${j.id}"><b>${j.title}</b></a><div class="small muted">${j.company?.name} · ${j.city}</div><div style="max-width:220px;margin-top:6px">${bar(s)}</div></div><b>${s}%</b></div>`)}</div>`
            : html`<div class="empty"><b>Add your skills to get recommendations</b><p>We match jobs to the skills in your profile and resume.</p><a class="btn btn-ghost" href="#/account/profile">Add skills</a></div>`}
        </section>
      </div>
      <aside class="stack">
        <section class="card card-tight" aria-labelledby="profH">
          <h2 id="profH" style="font-size:1.05rem">Profile</h2>
          <p style="margin:0"><b>${p.full_name || u.name}</b></p>
          <p class="small muted" style="margin:0 0 8px">${p.target_role || 'Add a target role'}${p.location ? ' · ' + p.location : ''}<br>${u.email}</p>
          ${bar(c.pct)}<p class="small muted" style="margin-top:6px">${c.pct === 100 ? 'Your profile is complete.' : 'Missing: ' + c.missing.join(', ')}</p>
          <a class="btn btn-sm btn-ghost" href="#/account/profile">Update profile</a>
        </section>
        <section class="card card-tight" aria-labelledby="cvH">
          <h2 id="cvH" style="font-size:1.05rem">Resume</h2>
          ${p.resume_path ? html`<p class="small" style="margin:0 0 8px">${icon('file')} <b>${p.resume_name}</b><br><span class="muted">Uploaded ${fmtDate(p.resume_uploaded_at)}</span></p><div class="row"><button class="btn btn-sm btn-ghost" type="button" id="viewCv">View</button><a class="btn btn-sm btn-ghost" href="#/account/profile">Replace</a></div>`
            : html`<p class="small muted">No resume uploaded yet.</p><a class="btn btn-sm btn-blue" href="#/account/profile">${icon('upload')} Upload resume</a>`}
        </section>
        <section class="card card-tight" aria-labelledby="mH">
          <div class="row between"><h2 id="mH" style="font-size:1.05rem;margin:0">AI job match results</h2><a class="small" href="#/account/ai">All</a></div>
          ${lastMatches.length ? html`<div class="list">${lastMatches.map(m => html`<a class="list-item" style="text-decoration:none;color:inherit" href="#/tools/match?job=${m.job_id}"><span class="grow small"><b>${m.job_title || job(m.job_id)?.title}</b><br><span class="muted">${fmtDate(m.created_at)} · ${m.source === 'ai' ? 'AI' : 'Keyword'}</span></span><b>${m.score}%</b></a>`)}</div>`
            : html`<p class="small muted">Run a Job Match check from any job page to see your results here.</p><a class="btn btn-sm btn-ghost" href="#/tools/match">Check a job</a>`}
        </section>
        <section class="card card-tight" aria-labelledby="rcH">
          <h2 id="rcH" style="font-size:1.05rem">Recommended certifications</h2>
          ${recCerts.length ? html`<div class="list">${recCerts.map(ce => html`<div class="list-item"><span class="small"><b>${ce.name}</b><br><span class="muted">${ce.provider} · ${ce.level}</span></span></div>`)}</div><a class="small" href="#/tools/certs">Why these? See details</a>`
            : html`<p class="small muted">Add your target role and skills to get suggestions.</p>`}
        </section>
      </aside>
    </div></div>`);
  const v = document.getElementById('viewCv'); if (v) v.onclick = () => resumeLink(p.resume_path, p.resume_name);
}

export async function section(app, ctx) {
  const which = ctx.params[0];
  if (which === 'profile') return profile(app);
  if (which === 'saved') return savedJobs(app);
  if (which === 'applications') return applications(app);
  if (which === 'ai') return aiHistory(app);
}

async function profile(app) {
  setHTML(app, html`<div class="wrap page">${spinner()}</div>`);
  const p = await api.getProfile();
  setHTML(app, html`<div class="wrap page">
    <div class="page-head"><span class="kicker">My account</span><h1>Profile and resume</h1><p>Employers see this when you apply. The AI tools use your skills, experience and resume text.</p></div>
    ${tabs('account/profile')}
    <div class="layout-r">
      <form class="card" id="pf" novalidate>
        <h2 style="font-size:1.15rem">Personal details</h2>
        <div class="fg2">
          <div class="field"><label for="full_name">Full name</label><input id="full_name" name="full_name" required maxlength="120" value="${p.full_name || ''}"></div>
          <div class="field"><label for="email">Email</label><input id="email" type="email" value="${p.email}" disabled><p class="hint">Your login email cannot be changed here.</p></div>
          <div class="field"><label for="phone">Phone</label><input id="phone" name="phone" type="tel" autocomplete="tel" maxlength="40" placeholder="+971 50 123 4567" value="${p.phone || ''}"></div>
          <div class="field"><label for="location">City</label><input id="location" name="location" maxlength="120" placeholder="Dubai" value="${p.location || ''}"></div>
          <div class="field"><label for="visa_status">Visa status</label><select id="visa_status" name="visa_status"><option value="">Choose...</option>${VISA_OPTIONS.map(o => html`<option ${p.visa_status === o ? 'selected' : ''}>${o}</option>`)}</select></div>
          <div class="field"><label for="linkedin">LinkedIn URL</label><input id="linkedin" name="linkedin" type="url" maxlength="200" placeholder="https://linkedin.com/in/..." value="${p.linkedin || ''}"></div>
        </div>
        <h2 style="font-size:1.15rem;margin-top:12px">Career details</h2>
        <div class="fg2">
          <div class="field"><label for="target_role">Target role</label><input id="target_role" name="target_role" maxlength="120" placeholder="e.g. SOC Analyst" value="${p.target_role || ''}"></div>
          <div class="field"><label for="experience_years">Years of experience</label><input id="experience_years" name="experience_years" type="number" min="0" max="60" inputmode="numeric" value="${p.experience_years ?? ''}"></div>
        </div>
        <div class="field"><label for="headline">Headline</label><input id="headline" name="headline" maxlength="200" placeholder="e.g. Security analyst with SIEM and incident response experience" value="${p.headline || ''}"></div>
        <div class="field"><label for="skills">Technical skills</label><textarea id="skills" name="skills" rows="3" placeholder="Separate with commas, e.g. SIEM, Python, AWS, ISO 27001">${(p.skills || []).join(', ')}</textarea></div>
        <div class="field"><label for="education">Education</label><textarea id="education" name="education" rows="3" maxlength="4000" placeholder="e.g. BSc Computer Science, University of Sharjah, 2022">${p.education || ''}</textarea></div>
        <div class="field"><label for="resume_text">Resume text</label><textarea id="resume_text" name="resume_text" rows="8" maxlength="20000" placeholder="Paste the text of your resume. The career tools read this to find your skills and certifications.">${p.resume_text || ''}</textarea><p class="hint">Text files you upload fill this in automatically. For PDF and Word files, paste the text here.</p></div>
        <button class="btn btn-blue" type="submit">Save profile</button>
      </form>
      <aside class="stack">
        <section class="card" aria-labelledby="rH">
          <h2 id="rH" style="font-size:1.1rem">Resume file</h2>
          <div id="cvNow">${p.resume_path ? html`<p class="small">${icon('file')} <b>${p.resume_name}</b><br><span class="muted">${Math.round((p.resume_size || 0) / 1024)} KB · uploaded ${fmtDate(p.resume_uploaded_at)}</span></p><div class="row" style="margin-bottom:12px"><button class="btn btn-sm btn-ghost" type="button" id="viewCv">View</button><button class="btn btn-sm btn-danger" type="button" id="delCv">Delete</button></div>` : html`<p class="small muted">No resume uploaded yet.</p>`}</div>
          <form id="cvForm" novalidate><div class="field"><label for="cv">${p.resume_path ? 'Replace with a new file' : 'Upload your resume'}</label><input id="cv" name="cv" type="file" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"><p class="hint">PDF, Word (.docx) or text. Up to 2 MB.</p></div>
          <button class="btn btn-sm" type="submit">${icon('upload')} Upload</button></form>
        </section>
        <section class="card" aria-labelledby="pwH">
          <h2 id="pwH" style="font-size:1.1rem">Change password</h2>
          <form id="pwForm" novalidate><div class="field"><label for="npw">New password</label><input id="npw" name="password" type="password" autocomplete="new-password"><p class="hint">At least 8 characters with a letter and a number.</p></div><button class="btn btn-sm btn-ghost" type="submit">Update password</button></form>
        </section>
        <section class="card" aria-labelledby="dH">
          <h2 id="dH" style="font-size:1.1rem">Your data</h2>
          <p class="small muted">Delete your saved AI results at any time.</p>
          <button class="btn btn-sm btn-danger" type="button" id="clearAi">Clear AI history</button>
          ${api.mode === 'demo' ? html`<hr><p class="small"><b>Demo only:</b> switch this account to the recruiter role to try changing application statuses.</p><button class="btn btn-sm btn-ghost" type="button" id="roleBtn">${api.isRecruiter() ? 'Switch back to job seeker' : 'Switch to demo recruiter'}</button>` : ''}
        </section>
      </aside>
    </div></div>`);

  const pf = document.getElementById('pf');
  pf.addEventListener('submit', async e => {
    e.preventDefault(); clearErrors(pf); const d = formData(pf); let bad = false;
    if (d.full_name.length < 2) { fieldError(pf, 'full_name', 'Enter your full name.'); bad = true; }
    if (d.phone && !/^\+?[\d\s()-]{6,40}$/.test(d.phone)) { fieldError(pf, 'phone', 'Enter a valid phone number.'); bad = true; }
    if (d.linkedin && !/^https:\/\//.test(d.linkedin)) { fieldError(pf, 'linkedin', 'Enter a full link starting with https://'); bad = true; }
    const yrs = d.experience_years === '' ? null : Number(d.experience_years);
    if (yrs !== null && (!Number.isInteger(yrs) || yrs < 0 || yrs > 60)) { fieldError(pf, 'experience_years', 'Enter a whole number from 0 to 60.'); bad = true; }
    if (bad) { pf.querySelector('[aria-invalid]')?.focus(); return; }
    const skills = [...new Set(d.skills.split(/[,\n]/).map(s => s.trim()).filter(Boolean))].slice(0, 60);
    await busy(pf.querySelector('[type=submit]'), async () => {
      try { await api.updateProfile({ ...d, skills, experience_years: yrs }); toast('Profile saved.'); }
      catch (x) { toast(x.message, 'error'); }
    }, 'Saving');
  });

  const cvForm = document.getElementById('cvForm');
  cvForm.addEventListener('submit', async e => {
    e.preventDefault(); clearErrors(cvForm);
    const file = cvForm.cv.files[0];
    const chk = await checkResumeFile(file); if (!chk.ok) { fieldError(cvForm, 'cv', chk.error); return; }
    await busy(cvForm.querySelector('[type=submit]'), async () => {
      try { await api.uploadResume(file); toast('Resume uploaded.'); profile(app); }
      catch (x) { fieldError(cvForm, 'cv', x.message); }
    }, 'Uploading');
  });
  const v = document.getElementById('viewCv'); if (v) v.onclick = () => resumeLink(p.resume_path);
  const del = document.getElementById('delCv');
  if (del) del.onclick = async () => {
    if (del.dataset.confirm !== '1') { del.dataset.confirm = '1'; del.textContent = 'Click again to delete'; setTimeout(() => { del.dataset.confirm = ''; del.textContent = 'Delete'; }, 4000); return; }
    await busy(del, async () => { try { await api.deleteResume(); toast('Resume deleted.'); profile(app); } catch (x) { toast(x.message, 'error'); } }, 'Deleting');
  };
  const pw = document.getElementById('pwForm');
  pw.addEventListener('submit', async e => {
    e.preventDefault(); clearErrors(pw); const np = pw.password.value;
    if (!(np.length >= 8 && /[a-z]/i.test(np) && /\d/.test(np))) { fieldError(pw, 'password', 'At least 8 characters with a letter and a number.'); return; }
    await busy(pw.querySelector('[type=submit]'), async () => { try { await api.updatePassword(np); pw.reset(); toast('Password updated.'); } catch (x) { toast(x.message, 'error'); } }, 'Saving');
  });
  const ca = document.getElementById('clearAi');
  ca.onclick = async () => {
    if (ca.dataset.confirm !== '1') { ca.dataset.confirm = '1'; ca.textContent = 'Click again to confirm'; setTimeout(() => { ca.dataset.confirm = ''; ca.textContent = 'Clear AI history'; }, 4000); return; }
    await busy(ca, async () => { try { await api.clearAiHistory(); toast('AI history cleared.'); ca.dataset.confirm = ''; } catch (x) { toast(x.message, 'error'); } }, 'Clearing');
    ca.textContent = 'Clear AI history';
  };
  const rb = document.getElementById('roleBtn');
  if (rb) rb.onclick = async () => { await api.setDemoRole(api.isRecruiter() ? 'seeker' : 'recruiter'); toast(api.isRecruiter() ? 'Demo recruiter view on.' : 'Back to job seeker.'); go(api.isRecruiter() ? 'recruiter' : 'account'); };
}

async function savedJobs(app) {
  setHTML(app, html`<div class="wrap page">${spinner()}</div>`);
  const saved = await api.listSaved();
  const list = saved.map(s => job(s.job_id)).filter(Boolean);
  setHTML(app, html`<div class="wrap page"><div class="page-head"><span class="kicker">My account</span><h1>Saved jobs</h1><p>Jobs you bookmarked. They are stored in your account.</p></div>${tabs('account/saved')}
    <div id="savedGrid">${list.length ? html`<div class="grid g2">${list.map(jobCard)}</div>` : html`<div class="card empty"><b>You have not saved any jobs yet</b><p>Tap the bookmark on a job to keep it here.</p><a class="btn" href="#/jobs">Browse jobs</a></div>`}</div></div>`);
  // Apply directly from saved jobs: add an Apply button to each card.
  list.forEach(j => {
    const foot = app.querySelector(`[data-job="${j.id}"] .job-foot .row`);
    if (foot && !application(j.id)) { const a = document.createElement('a'); a.className = 'btn btn-sm btn-blue'; a.href = '#/apply/' + j.id; a.textContent = 'Apply'; a.style.position = 'relative'; a.style.zIndex = 2; foot.appendChild(a); }
  });
  const onChange = e => { if (!e.detail.saved) { app.querySelector(`[data-job="${e.detail.id}"]`)?.remove(); if (!app.querySelector('[data-job]')) savedJobs(app); } };
  window.addEventListener('saved-changed', onChange);
  return () => window.removeEventListener('saved-changed', onChange);
}

async function applications(app) {
  setHTML(app, html`<div class="wrap page">${spinner()}</div>`);
  const apps = await api.listApplications();
  setHTML(app, html`<div class="wrap page"><div class="page-head"><span class="kicker">My account</span><h1>My applications</h1><p>Status updates come from the employer's review: Pending, Under Review, Shortlisted, Interview or Rejected.</p></div>${tabs('account/applications')}
    ${apps.length ? html`<div class="card table-wrap"><table><thead><tr><th>Job</th><th>Applied</th><th>Resume sent</th><th>Status</th><th>Last update</th></tr></thead><tbody>
      ${apps.map(a => { const j = job(a.job_id); return html`<tr><td><a href="#/job/${a.job_id}"><b>${j?.title || 'Job removed'}</b></a><br><span class="small muted">${j?.company?.name || ''}</span></td><td>${fmtDate(a.created_at)}</td><td><button class="linkbtn small" type="button" data-cv="${a.resume_path}">${a.resume_name || 'Resume'}</button></td><td>${statusLabel(a.status)}</td><td class="small muted">${fmtDate(a.updated_at)}</td></tr>`; })}
    </tbody></table></div>` : html`<div class="card empty"><b>No applications yet</b><p>Find a job you like and press Apply Now.</p><a class="btn" href="#/jobs">Browse jobs</a></div>`}</div>`);
  app.querySelectorAll('[data-cv]').forEach(b => b.onclick = () => resumeLink(b.dataset.cv));
}

async function aiHistory(app) {
  setHTML(app, html`<div class="wrap page">${spinner()}</div>`);
  const ms = await api.listMatches();
  const label = { match: 'Job match', gap: 'Skill gap', certs: 'Certifications', resume: 'Resume' };
  setHTML(app, html`<div class="wrap page"><div class="page-head"><span class="kicker">My account</span><h1>AI results</h1><p>Results from the career tools you have run. Each one shows whether it came from AI or keyword analysis.</p></div>${tabs('account/ai')}
    ${ms.length ? html`<div class="card"><div class="list">${ms.map(m => html`<div class="list-item"><span class="pill">${label[m.tool] || m.tool}</span><div class="grow"><b>${m.job_title || job(m.job_id)?.title || m.target || 'Your profile'}</b><div class="small muted">${fmtDate(m.created_at)}</div></div>${sourceBadge(m.source)}${m.score != null ? html`<b>${m.score}%</b>` : ''}${m.tool === 'match' && m.job_id ? html`<a class="btn btn-sm btn-ghost" href="#/tools/match?job=${m.job_id}">Re-run</a>` : ''}</div>`)}</div></div>`
      : html`<div class="card empty"><b>No results yet</b><p>Try the career tools to see your match scores and skill gaps here.</p><a class="btn" href="#/tools">Open career tools</a></div>`}</div>`);
}

// ---------- application flow ----------
export async function apply(app, { params }) {
  const j = job(params[0]);
  if (!j) { setHTML(app, html`<div class="wrap page"><div class="card empty"><b>This job is no longer available</b><a class="btn" href="#/jobs">Back to all jobs</a></div></div>`); return; }
  const existing = application(j.id);
  if (existing) {
    setHTML(app, html`<div class="wrap page"><div class="auth-card"><div class="card">${notice('info', `You already applied for ${j.title} on ${fmtDate(existing.created_at)}.`, 'Each job accepts one application per person.')}<p style="margin-top:14px">Current status: ${statusLabel(existing.status)}</p><div class="row"><a class="btn" href="#/account/applications">Track application</a><a class="btn btn-ghost" href="#/jobs">Find more jobs</a></div></div></div></div>`);
    return;
  }
  setHTML(app, html`<div class="wrap page">${spinner()}</div>`);
  const p = await api.getProfile(); const u = user();
  setHTML(app, html`<div class="wrap page">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="#/job/${j.id}">${icon('back')} Back to the job</a></nav>
    <div class="layout-r">
      <form class="card" id="af" novalidate>
        <span class="kicker">Apply</span><h1 style="font-size:1.7rem">${j.title}</h1><p class="muted">${j.company?.name} · ${j.city} · ${salary(j)}</p>
        ${j.is_demo ? notice('warn', 'This is a demo listing. Your application is saved so you can try the full flow, but no real employer receives it.') : ''}
        <div class="form-err" id="err" role="alert" hidden style="margin-top:14px"></div>
        <h2 style="font-size:1.1rem;margin-top:18px">Your details</h2>
        <div class="fg2">
          <div class="field"><label for="full_name">Full name</label><input id="full_name" name="full_name" autocomplete="name" required maxlength="120" value="${p.full_name || u.name || ''}"></div>
          <div class="field"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required maxlength="200" value="${p.email || ''}"></div>
          <div class="field"><label for="phone">Phone</label><input id="phone" name="phone" type="tel" autocomplete="tel" required maxlength="40" placeholder="+971 50 123 4567" value="${p.phone || ''}"></div>
          <div class="field"><label for="visa_status">Visa status</label><select id="visa_status" name="visa_status" required><option value="">Choose...</option>${VISA_OPTIONS.map(o => html`<option ${p.visa_status === o ? 'selected' : ''}>${o}</option>`)}</select></div>
          <div class="field"><label for="notice_period">Notice period</label><select id="notice_period" name="notice_period"><option>Immediately available</option><option>2 weeks</option><option selected>1 month</option><option>2 months</option><option>3 months or more</option></select></div>
        </div>
        ${!j.visa_sponsorship ? html`<p class="small muted">${icon('info')} This employer does not sponsor visas. Make sure you already have the right to work.</p>` : ''}
        <h2 style="font-size:1.1rem;margin-top:12px">Resume</h2>
        ${p.resume_path ? html`<label class="check field"><input type="radio" name="cvChoice" value="profile" checked> Use my saved resume: <b>${p.resume_name}</b></label>
          <label class="check field"><input type="radio" name="cvChoice" value="new"> Upload a different file for this job</label>` : html`<input type="hidden" name="cvChoice" value="new">`}
        <div class="field file-drop" id="cvBox" ${p.resume_path ? 'hidden' : ''}><label for="cv" class="grow">${icon('upload')} Resume file<span class="hint" style="display:block;font-weight:400">PDF, Word (.docx) or text, up to 2 MB</span></label><input id="cv" name="cv" type="file" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"></div>
        <div class="field"><label for="cover_letter">Cover note <span class="muted">(optional)</span></label><textarea id="cover_letter" name="cover_letter" maxlength="4000" rows="6" placeholder="A few lines on why you are a good fit for this role."></textarea></div>
        <label class="check field"><input type="checkbox" name="consent" required> <span class="small">I confirm these details are true and agree to share them and my resume with ${j.company?.name}.</span></label>
        <button class="btn btn-blue" type="submit">Submit application</button>
      </form>
      <aside class="sticky stack">
        <div class="card card-tight"><b class="small">Before you submit</b><ul class="small" style="padding-left:1.1em;margin:8px 0 0"><li>Check your phone number is reachable.</li><li><a href="#/tools/match?job=${j.id}">Check your match</a> for this job.</li><li>Never pay anyone to process a job application.</li></ul></div>
      </aside>
    </div></div>`);

  const f = document.getElementById('af');
  f.querySelectorAll('[name=cvChoice]').forEach(r => r.addEventListener('change', () => { document.getElementById('cvBox').hidden = f.cvChoice.value !== 'new'; }));
  f.addEventListener('submit', async e => {
    e.preventDefault(); clearErrors(f); const err = document.getElementById('err'); err.hidden = true;
    const d = formData(f); let bad = false;
    if (d.full_name.length < 2) { fieldError(f, 'full_name', 'Enter your full name.'); bad = true; }
    if (!EMAIL_RE.test(d.email)) { fieldError(f, 'email', 'Enter a valid email address.'); bad = true; }
    if (!/^\+?[\d\s()-]{6,40}$/.test(d.phone)) { fieldError(f, 'phone', 'Enter a valid phone number, for example +971 50 123 4567.'); bad = true; }
    if (!d.visa_status) { fieldError(f, 'visa_status', 'Choose your visa status.'); bad = true; }
    const useProfile = (f.cvChoice.value || 'new') === 'profile';
    const file = useProfile ? null : f.cv.files[0];
    if (!useProfile) { const chk = await checkResumeFile(file); if (!chk.ok) { fieldError(f, 'cv', chk.error); bad = true; } }
    if (!f.consent.checked) { fieldError(f, 'consent', 'Please confirm to submit.'); bad = true; }
    if (bad) { f.querySelector('[aria-invalid]')?.focus(); return; }
    await busy(f.querySelector('[type=submit]'), async () => {
      try {
        const a = await submitApplication({ job_id: j.id, full_name: d.full_name, email: d.email, phone: d.phone, visa_status: d.visa_status, notice_period: d.notice_period, cover_letter: d.cover_letter, use_profile_resume: useProfile }, file);
        if (!p.phone) api.updateProfile({ phone: d.phone, visa_status: d.visa_status }).catch(() => {});
        setHTML(app, html`<div class="wrap page"><div class="auth-card" style="max-width:560px"><div class="card center">
          <div style="width:56px;height:56px;border-radius:50%;background:var(--greenSoft);color:var(--green);display:grid;place-items:center;margin:0 auto 14px">${icon('check')}</div>
          <h1 style="font-size:1.7rem">Application submitted</h1>
          <p>Your application for <b>${j.title}</b> at ${j.company?.name} was received on ${fmtDate(a.created_at)}.</p>
          <p class="muted small">Its status is ${statusLabel(a.status)}. You will see updates in your dashboard as the employer reviews it.</p>
          <div class="row" style="justify-content:center;margin-top:16px"><a class="btn btn-blue" href="#/account/applications">View my applications</a><a class="btn btn-ghost" href="#/jobs">Find more jobs</a></div>
        </div></div></div>`);
        toast('Application submitted.');
      } catch (x) { err.textContent = x.message; err.hidden = false; err.scrollIntoView({ block: 'center' }); }
    }, 'Submitting');
  });
}

// ---------- recruiter review ----------
export async function recruiter(app) {
  if (!api.isRecruiter()) {
    setHTML(app, html`<div class="wrap page"><div class="auth-card"><div class="card"><h1 style="font-size:1.6rem">Recruiter review</h1>
      ${api.mode === 'demo' ? html`<p>In the live site only accounts given the recruiter role by an administrator can see this page. In demo mode you can switch your own account to try it.</p><button class="btn btn-blue" type="button" id="rb">Switch to demo recruiter</button>`
        : html`<p>This page is for recruiters only. Ask an administrator for access.</p>`}</div></div></div>`);
    const rb = document.getElementById('rb'); if (rb) rb.onclick = async () => { await api.setDemoRole('recruiter'); recruiter(app); };
    return;
  }
  setHTML(app, html`<div class="wrap page">${spinner()}</div>`);
  const apps = await api.listAllApplications();
  setHTML(app, html`<div class="wrap page"><div class="page-head"><span class="kicker">Recruiter</span><h1>Review applications</h1><p>Change an application's status and the applicant sees it in their dashboard. ${api.mode === 'demo' ? 'Demo mode shows applications made in this browser.' : ''}</p></div>${tabs('recruiter')}
    ${apps.length ? html`<div class="card table-wrap"><table><thead><tr><th>Applicant</th><th>Job</th><th>Applied</th><th>Resume</th><th>Status</th></tr></thead><tbody>
      ${apps.map(a => { const j = job(a.job_id); return html`<tr><td><b>${a.full_name}</b><br><span class="small muted">${a.email} · ${a.phone}</span><br><span class="small muted">${a.visa_status}${a.notice_period ? ' · notice ' + a.notice_period : ''}</span>${a.cover_letter ? html`<details class="small"><summary>Cover note</summary><p style="white-space:pre-wrap">${a.cover_letter}</p></details>` : ''}</td>
        <td>${j?.title || a.job_id}<br><span class="small muted">${j?.company?.name || ''}</span></td><td class="small">${fmtDate(a.created_at)}</td>
        <td><button class="linkbtn small" type="button" data-cv="${a.resume_path}">${a.resume_name || 'Resume'}</button></td>
        <td><label class="sr" for="st-${a.id}">Status for ${a.full_name}</label><select id="st-${a.id}" data-app="${a.id}" style="min-width:150px">${Object.entries(STATUS).map(([k, l]) => html`<option value="${k}" ${a.status === k ? 'selected' : ''}>${l}</option>`)}</select></td></tr>`; })}
    </tbody></table></div>` : html`<div class="card empty"><b>No applications yet</b><p>Applications appear here as job seekers apply.</p></div>`}</div>`);
  app.querySelectorAll('[data-cv]').forEach(b => b.onclick = () => resumeLink(b.dataset.cv));
  app.querySelectorAll('[data-app]').forEach(s => s.addEventListener('change', async () => {
    s.disabled = true;
    try { await api.setApplicationStatus(s.dataset.app, s.value); await refreshUserData(); toast('Status updated to ' + STATUS[s.value] + '.'); }
    catch (x) { toast(x.message, 'error'); }
    finally { s.disabled = false; }
  }));
}

