import { html, setHTML, toast, busy, spinner, safeUrl, formData, fieldError, clearErrors } from '../lib/dom.js';
import { icon, notice, sourceBadge, ring, bar, certName } from '../lib/ui.js';
import { api, user, job, jobs } from '../services/store.js';
import { runTool, aiLive } from '../services/ai.js';
import { CATEGORIES } from '../data/jobs.js';
import { findSkill } from '../data/skills.js';
import { resumePdf } from '../lib/pdf.js';
import { loginFirst, setQuery } from '../lib/router.js';
import { CONFIG } from '../config.js';

const TOOLS = [
  { id: 'resume', name: 'AI Resume Builder', icon: 'file', text: 'Enter your details and get a clean, professional one-page resume. Edit it, pick a template and download a PDF.' },
  { id: 'match', name: 'AI Job Match Score', icon: 'target', text: 'Compare your resume with any job. See your match percentage, matching and missing skills, and what to improve.' },
  { id: 'gap', name: 'Skill Gap Analysis', icon: 'chart', text: 'Compare your skills with a target job or role. Get learning topics, suggested courses and a personal roadmap.' },
  { id: 'certs', name: 'AI Certification Recommendations', icon: 'award', text: 'Get certifications that fit your skills, education, experience and target role, with official links.' }
];

const statusNote = () => aiLive()
  ? notice('ok', `AI analysis is live. Your details and resume text are sent to the AI provider only when you run a tool. Each tool can be used ${CONFIG.AI_DAILY_LIMIT} times a day.`)
  : notice('warn', 'AI not live yet. No AI service is connected, so these tools run a keyword analysis in your browser: they compare the skills in your profile and resume with real job and certification data. Results are real calculations on your data and are labelled "Keyword analysis". They switch to full AI analysis once an AI service is connected.');

function frame(app, t, body) {
  setHTML(app, html`<div class="wrap page">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="#/tools">${icon('back')} All career tools</a></nav>
    <div class="page-head"><span class="kicker">Career tools</span><h1>${t.name}</h1><p>${t.text}</p></div>
    <div style="margin-bottom:20px">${statusNote()}</div>${body}</div>`);
}

function needLogin(app, t, path) {
  frame(app, t, html`<div class="card empty"><b>Log in to use this tool</b><p>The tools read your saved profile and resume, and save your results to your dashboard.</p><div class="row" style="justify-content:center"><a class="btn btn-blue" href="#/login?next=${encodeURIComponent(path)}">Log in</a><a class="btn btn-ghost" href="#/register?next=${encodeURIComponent(path)}">Create account</a></div></div>`);
}

const jobOptions = sel => CATEGORIES.map(c => html`<optgroup label="${c.name}">${jobs().filter(j => j.category === c.id).map(j => html`<option value="${j.id}" ${sel === j.id ? 'selected' : ''}>${j.title} · ${j.company?.name}</option>`)}</optgroup>`);

async function profileOrEmpty() { try { return await api.getProfile(); } catch { return {}; } }

function profileHint(p) {
  const n = (p.skills || []).length;
  return html`<p class="small muted">Using your profile: ${n} ${n === 1 ? 'skill' : 'skills'}${p.experience_years != null && p.experience_years !== '' ? `, ${p.experience_years} years of experience` : ''}${p.resume_text ? ', resume text' : ''}. <a href="#/account/profile">Edit profile</a></p>`;
}

export async function hub(app) {
  setHTML(app, html`<div class="wrap page">
    <div class="page-head"><span class="kicker">AI career tools</span><h1>Career tools</h1><p>Four tools that use your own profile and resume to help you apply smarter.</p></div>
    <div style="margin-bottom:22px">${statusNote()}</div>
    <div class="grid g2">${TOOLS.map(t => html`<a class="card tool-card" href="#/tools/${t.id}"><span class="ico-wrap">${icon(t.icon)}</span><h2 style="font-size:1.2rem;margin:6px 0 2px">${t.name}</h2><span class="muted">${t.text}</span><span class="small" style="color:var(--blue);margin-top:6px">Open tool →</span></a>`)}</div>
    ${user() ? '' : html`<div class="card" style="margin-top:22px"><div class="row between"><span><b>Create a free account</b> to save results to your dashboard.</span><a class="btn btn-blue" href="#/register?next=tools">Create account</a></div></div>`}
  </div>`);
}

// ---------- B. Job match ----------
export async function match(app, { query, path }) {
  const t = TOOLS[1];
  if (!user()) return needLogin(app, t, path + (query.toString() ? '?' + query : ''));
  const p = await profileOrEmpty();
  const sel = query.get('job') || '';
  frame(app, t, html`<div class="layout-r">
    <div class="stack">
      <form class="card" id="mf" novalidate>
        <div class="field"><label for="job">Job to compare with</label><select id="job" name="job" required><option value="">Choose a job...</option>${jobOptions(sel)}</select></div>
        <div class="field"><label for="extra">Resume text <span class="muted">(optional)</span></label><textarea id="extra" name="extra" rows="5" placeholder="Paste your resume here to include it, or leave empty to use your saved profile and resume text."></textarea></div>
        ${profileHint(p)}
        <button class="btn btn-blue" type="submit">${icon('target')} Check my match</button>
      </form>
      <div id="out" aria-live="polite"></div>
    </div>
    <aside class="sticky" id="jobSide"></aside></div>`);
  const f = document.getElementById('mf');
  const side = () => { const j = job(f.job.value); setHTML(document.getElementById('jobSide'), j ? html`<div class="card card-tight"><b>${j.title}</b><p class="small muted">${j.company?.name} · ${j.city}</p><span class="mono muted">Required skills</span><div class="tags" style="margin:6px 0 10px">${j.skills.map(s => html`<span class="tag">${s}</span>`)}</div>${j.certifications.length ? html`<span class="mono muted">Certifications</span><p class="small">${j.certifications.map(certName).join(', ')}</p>` : ''}<a class="small" href="#/job/${j.id}">View job details</a></div>` : ''); };
  f.job.addEventListener('change', () => { side(); const q = new URLSearchParams(); if (f.job.value) q.set('job', f.job.value); setQuery('tools/match', q); });
  side();
  const run = async () => {
    clearErrors(f); const j = job(f.job.value);
    if (!j) { fieldError(f, 'job', 'Choose a job to compare with.'); return; }
    const out = document.getElementById('out');
    if (!(p.skills || []).length && !p.resume_text && !f.extra.value.trim()) { setHTML(out, notice('warn', 'We need some information about you first.', 'Add skills or resume text to your profile, or paste your resume above.')); return; }
    setHTML(out, html`<div class="card">${spinner('Comparing your resume with the job')}</div>`);
    await busy(f.querySelector('[type=submit]'), async () => {
      try {
        const r = await runTool('match', { profile: p, job: j, extraText: f.extra.value.trim() });
        await api.saveMatch({ tool: 'match', source: r.source, job_id: j.id, job_title: j.title, score: r.score, matched: r.matched, missing: r.missing, improvements: r.improvements });
        const c = r.score >= 75 ? 'var(--green)' : r.score >= 50 ? 'var(--blue)' : r.score >= 30 ? '#d08700' : 'var(--red)';
        setHTML(out, html`<section class="card" aria-labelledby="resH">
          <div class="row between"><h2 id="resH" style="font-size:1.2rem;margin:0">Your match for ${j.title}</h2>${sourceBadge(r.source)}</div>
          <div class="meter" style="margin:18px 0">${ring(r.score)}<div class="grow"><p style="margin:0 0 6px"><b>${r.score >= 75 ? 'Strong match' : r.score >= 50 ? 'Good match' : r.score >= 30 ? 'Partial match' : 'Low match'}</b>: ${r.matched.length} of ${j.skills.length} required skills found.</p>${bar(r.score, c)}${r.summary ? html`<p class="small" style="margin-top:8px">${r.summary}</p>` : ''}</div></div>
          <div class="grid g2">
            <div><h3 style="font-size:1rem">Matching skills</h3>${r.matched.length ? html`<div class="tags">${r.matched.map(s => html`<span class="tag tag-ok">${icon('check')} ${s}</span>`)}</div>` : html`<p class="small muted">None of the listed skills were found.</p>`}</div>
            <div><h3 style="font-size:1rem">Missing skills</h3>${r.missing.length ? html`<div class="tags">${r.missing.map(s => html`<span class="tag tag-miss">${s}</span>`)}</div>` : html`<p class="small muted">No missing skills.</p>`}</div>
          </div>
          ${r.certs_matched || r.certs_missing ? html`<p class="small" style="margin-top:14px"><b>Certifications:</b> ${j.certifications.length ? j.certifications.map(id => html`<span class="tag ${r.certs_matched?.includes(id) ? 'tag-ok' : 'tag-warn'}" style="margin-right:4px">${certName(id)}</span>`) : 'none listed for this job.'}</p>` : ''}
          <h3 style="font-size:1rem;margin-top:16px">Recommended improvements</h3>
          <ul>${r.improvements.map(i => html`<li>${i}</li>`)}</ul>
          <div class="row" style="margin-top:10px"><a class="btn btn-blue" href="#/apply/${j.id}">Apply for this job</a><a class="btn btn-ghost" href="#/tools/gap?job=${j.id}">Plan my skill gaps</a></div>
          <p class="small muted" style="margin-top:12px">Saved to your dashboard. A match score is guidance only; employers make their own decisions.</p>
        </section>`);
        out.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (x) { setHTML(out, notice('warn', x.message)); toast(x.message, 'error'); }
    }, 'Analysing');
  };
  f.addEventListener('submit', e => { e.preventDefault(); run(); });
  if (sel && job(sel)) run();
}

// ---------- C. Skill gap ----------
export async function gap(app, { query, path }) {
  const t = TOOLS[2];
  if (!user()) return needLogin(app, t, path + (query.toString() ? '?' + query : ''));
  const p = await profileOrEmpty();
  const sel = query.get('job') || '';
  frame(app, t, html`<div class="stack">
    <form class="card" id="gf" novalidate>
      <div class="fg2">
        <div class="field"><label for="role">Target role</label><input id="role" name="role" placeholder="e.g. Cloud Security Engineer" value="${sel ? '' : p.target_role || ''}"><p class="hint">Or pick a specific job instead.</p></div>
        <div class="field"><label for="job">Specific job <span class="muted">(optional)</span></label><select id="job" name="job"><option value="">No specific job</option>${jobOptions(sel)}</select></div>
      </div>
      <div class="field"><label for="extra">Extra skills or resume text <span class="muted">(optional)</span></label><textarea id="extra" name="extra" rows="3" placeholder="Anything not in your profile yet."></textarea></div>
      ${profileHint(p)}
      <button class="btn btn-blue" type="submit">${icon('chart')} Analyse my skill gaps</button>
    </form>
    <div id="out" aria-live="polite"></div></div>`);
  const f = document.getElementById('gf');
  const run = async () => {
    clearErrors(f); const j = job(f.job.value); const role = f.role.value.trim();
    if (!j && role.length < 3) { fieldError(f, 'role', 'Enter a target role or pick a job.'); return; }
    const out = document.getElementById('out');
    setHTML(out, html`<div class="card">${spinner('Comparing your skills with the role')}</div>`);
    await busy(f.querySelector('[type=submit]'), async () => {
      try {
        const r = await runTool('gap', { profile: p, job: j, role, jobs: jobs(), extraText: f.extra.value.trim() });
        const required = r.existing.length + r.improve.length + r.missing.length;
        if (!required) { setHTML(out, notice('info', `We could not find enough jobs for "${role}" to work out the skills it needs. Try a more common title, such as "DevOps Engineer", or pick a specific job.`)); return; }
        await api.saveMatch({ tool: 'gap', source: r.source, job_id: r.job_id, target: r.target, score: Math.round(100 * r.existing.length / required), existing: r.existing, improve: r.improve, missing: r.missing });
        const course = s => findSkill(s)?.course;
        setHTML(out, html`<section class="card" aria-labelledby="gH">
          <div class="row between"><h2 id="gH" style="font-size:1.2rem;margin:0">Skill gaps for ${r.target}</h2>${sourceBadge(r.source)}</div>
          <p class="small muted" style="margin-top:6px">${r.existing.length} of ${required} key skills covered.</p>${bar(Math.round(100 * r.existing.length / required))}
          <div class="grid g3" style="margin-top:18px">
            <div><h3 style="font-size:1rem">Existing skills</h3>${r.existing.length ? html`<div class="tags">${r.existing.map(s => html`<span class="tag tag-ok">${s}</span>`)}</div>` : html`<p class="small muted">None yet.</p>`}</div>
            <div><h3 style="font-size:1rem">Needs improvement</h3><p class="small muted" style="margin:0 0 6px">Close to what you know.</p>${r.improve.length ? html`<div class="tags">${r.improve.map(s => html`<span class="tag tag-warn">${s}</span>`)}</div>` : html`<p class="small muted">None.</p>`}</div>
            <div><h3 style="font-size:1rem">Missing skills</h3>${r.missing.length ? html`<div class="tags">${r.missing.map(s => html`<span class="tag tag-miss">${s}</span>`)}</div>` : html`<p class="small muted">None.</p>`}</div>
          </div>
          ${r.topics.length ? html`<h3 style="font-size:1rem;margin-top:22px">Recommended learning topics and courses</h3>
            <div class="table-wrap"><table><thead><tr><th>Skill</th><th>Learn</th><th>Suggested free course</th></tr></thead><tbody>${r.topics.map(x => { const c = x.course || course(x.skill); return html`<tr><td><b>${x.skill}</b></td><td>${x.topic}</td><td>${c ? html`<a href="${safeUrl(c.url)}" target="_blank" rel="noopener noreferrer">${c.name}</a>` : html`<span class="muted">Search the provider's free training</span>`}</td></tr>`; })}</tbody></table></div>` : ''}
          <h3 style="font-size:1rem;margin-top:22px">Your learning roadmap</h3>
          <ol class="roadmap">${r.roadmap.map(s => html`<li><span class="when">${s.when}</span><b style="display:block">${s.focus}</b><ul class="small" style="margin:4px 0 0;padding-left:1.1em">${s.items.map(i => html`<li>${i}</li>`)}</ul></li>`)}</ol>
          <div class="row"><a class="btn btn-ghost" href="#/account/profile">Update my skills</a>${r.job_id ? html`<a class="btn btn-ghost" href="#/tools/match?job=${r.job_id}">Check my match</a>` : html`<a class="btn btn-ghost" href="#/jobs?q=${encodeURIComponent(r.target)}">Find ${r.target} jobs</a>`}</div>
        </section>`);
        out.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (x) { setHTML(out, notice('warn', x.message)); }
    }, 'Analysing');
  };
  f.addEventListener('submit', e => { e.preventDefault(); run(); });
  f.job.addEventListener('change', () => { if (f.job.value) f.role.value = ''; });
  if (sel && job(sel)) run();
}

// ---------- D. Certification recommendations ----------
export async function certs(app, { query, path }) {
  const t = TOOLS[3];
  if (!user()) return needLogin(app, t, path);
  const p = await profileOrEmpty();
  frame(app, t, html`<div class="stack">
    <form class="card" id="cf" novalidate>
      <div class="fg2">
        <div class="field"><label for="role">Target job role</label><input id="role" name="role" placeholder="e.g. Penetration Tester" value="${p.target_role || ''}"></div>
        <div class="field"><label for="yrs">Years of experience</label><input id="yrs" name="yrs" type="number" min="0" max="60" value="${p.experience_years ?? ''}"></div>
      </div>
      <div class="field"><label for="edu">Education</label><input id="edu" name="edu" value="${p.education || ''}" placeholder="e.g. BSc Information Technology"></div>
      <div class="field"><label for="extra">Skills or certifications you already have <span class="muted">(optional)</span></label><textarea id="extra" name="extra" rows="3" placeholder="e.g. CompTIA Security+, Python, AWS"></textarea></div>
      ${profileHint(p)}
      <button class="btn btn-blue" type="submit">${icon('award')} Recommend certifications</button>
    </form>
    <div id="out" aria-live="polite"></div></div>`);
  const f = document.getElementById('cf');
  f.addEventListener('submit', async e => {
    e.preventDefault(); clearErrors(f); const d = formData(f);
    if (d.role.length < 3) { fieldError(f, 'role', 'Enter the role you are aiming for.'); return; }
    const prof = { ...p, target_role: d.role, experience_years: d.yrs === '' ? p.experience_years : Number(d.yrs), education: d.edu };
    const out = document.getElementById('out');
    setHTML(out, html`<div class="card">${spinner('Finding certifications for you')}</div>`);
    await busy(f.querySelector('[type=submit]'), async () => {
      try {
        const r = await runTool('certs', { profile: prof, role: d.role, extraText: d.extra });
        await api.saveMatch({ tool: 'certs', source: r.source, target: d.role, items: r.items.map(c => c.id) });
        setHTML(out, html`<section aria-labelledby="cH">
          <div class="row between" style="margin-bottom:12px"><h2 id="cH" style="font-size:1.2rem;margin:0">Recommended for ${d.role}</h2>${sourceBadge(r.source)}</div>
          ${r.held?.length ? html`<p class="small muted">Already held (skipped): ${r.held.map(certName).join(', ')}</p>` : ''}
          ${r.items.length ? html`<div class="grid g2">${r.items.map((c, i) => html`<article class="card" style="display:flex;flex-direction:column;gap:8px">
            <div class="row between"><span class="mono muted">#${i + 1} · ${c.provider}</span><span class="pill pill-blue">${c.level}</span></div>
            <h3 style="margin:0">${c.name}</h3><p class="small muted" style="margin:0">${c.description}</p>
            <ul class="small" style="margin:0;padding-left:1.1em">${c.reasons.map(x => html`<li>${x}</li>`)}</ul>
            <div class="row" style="margin-top:auto"><a class="btn btn-sm btn-ghost" href="${safeUrl(c.url)}" target="_blank" rel="noopener noreferrer">Official site ${icon('ext')}</a><a class="small" href="#/jobs?cert=${c.id}">Jobs that ask for it</a></div>
          </article>`)}</div>` : notice('info', 'No strong matches. Try a more specific role, such as "SOC Analyst", "IT Auditor" or "DevOps Engineer".')}
        </section>`);
        if (e.isTrusted || e.submitter) out.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (x) { setHTML(out, notice('warn', x.message)); }
    }, 'Thinking');
  });
  if (p.target_role) f.requestSubmit();
}

// ---------- A. Resume builder ----------
function setPath(o, path, v) { const ks = path.split('.'); const last = ks.pop(); const t = ks.reduce((a, k) => a[k], o); t[last] = v; }
const ed = (path, value, tag = 'span', cls = '') => html`${tag === 'li' ? html`<li class="${cls}" contenteditable="true" data-p="${path}">${value}</li>` : tag === 'p' ? html`<p class="${cls}" contenteditable="true" data-p="${path}">${value}</p>` : tag === 'h2' ? html`<h2 contenteditable="true" data-p="${path}">${value}</h2>` : html`<div class="${cls}" contenteditable="true" data-p="${path}">${value}</div>`}`;

function resumeView(r, tpl) {
  const blocks = (title, key) => r[key]?.length ? html`<h3>${title}</h3>${r[key].map((b, i) => html`${ed(`${key}.${i}.head`, b.head, 'div', 'r-head')}${b.bullets.length ? html`<ul>${b.bullets.map((x, k) => ed(`${key}.${i}.bullets.${k}`, x, 'li'))}</ul>` : ''}`)}` : '';
  return html`<div class="resume t-${tpl}" id="resume-preview">
    ${ed('name', r.name || 'Your name', 'h2')}
    ${r.title ? ed('title', r.title, 'div', 'r-title') : ''}
    <div class="r-contact">${r.contact.join('  ·  ')}${r.visa ? html`<br>Visa: ${r.visa}` : ''}</div>
    <h3>Summary</h3>${ed('summary', r.summary, 'p')}
    ${r.skills.length ? html`<h3>Skills</h3>${r.skills.map(g => html`<div><b>${g.label}:</b> ${g.items.join(', ')}</div>`)}` : ''}
    ${blocks('Experience', 'experience')}${blocks('Projects', 'projects')}${blocks('Education', 'education')}
    ${r.certifications.length ? html`<h3>Certifications</h3><ul>${r.certifications.map((c, i) => ed('certifications.' + i, c, 'li'))}</ul>` : ''}
  </div>`;
}

function resumeText(r) {
  const out = [r.name, r.title, r.contact.join(' | '), '', 'SUMMARY', r.summary, '', 'SKILLS', ...r.skills.map(g => `${g.label}: ${g.items.join(', ')}`)];
  for (const [t, k] of [['EXPERIENCE', 'experience'], ['PROJECTS', 'projects'], ['EDUCATION', 'education']]) if (r[k]?.length) { out.push('', t); r[k].forEach(b => { out.push(b.head, ...b.bullets.map(x => '- ' + x)); }); }
  if (r.certifications.length) out.push('', 'CERTIFICATIONS', ...r.certifications);
  return out.filter(x => x !== undefined).join('\n').slice(0, 20000);
}

export async function resume(app, { path }) {
  const t = TOOLS[0];
  if (!user()) return needLogin(app, t, path);
  const p = await profileOrEmpty();
  frame(app, t, html`<div class="layout-r" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)">
    <form class="card" id="rf" novalidate>
      <h2 style="font-size:1.1rem">Personal details</h2>
      <div class="fg2">
        <div class="field"><label for="full_name">Full name</label><input id="full_name" name="full_name" required value="${p.full_name || ''}"></div>
        <div class="field"><label for="target_role">Job title you want</label><input id="target_role" name="target_role" value="${p.target_role || ''}" placeholder="e.g. DevOps Engineer"></div>
        <div class="field"><label for="email">Email</label><input id="email" name="email" type="email" value="${p.email || ''}"></div>
        <div class="field"><label for="phone">Phone</label><input id="phone" name="phone" value="${p.phone || ''}"></div>
        <div class="field"><label for="location">City</label><input id="location" name="location" value="${p.location || ''}"></div>
        <div class="field"><label for="linkedin">LinkedIn</label><input id="linkedin" name="linkedin" value="${p.linkedin || ''}"></div>
        <div class="field"><label for="visa_status">Visa status</label><input id="visa_status" name="visa_status" value="${p.visa_status || ''}"></div>
        <div class="field"><label for="experience_years">Years of experience</label><input id="experience_years" name="experience_years" type="number" min="0" max="60" value="${p.experience_years ?? ''}"></div>
      </div>
      <div class="field"><label for="summary">Professional summary <span class="muted">(optional)</span></label><textarea id="summary" name="summary" rows="3" placeholder="Leave empty and we will draft one from your details."></textarea></div>
      <div class="field"><label for="skills">Technical skills</label><textarea id="skills" name="skills" rows="2" placeholder="Comma separated">${(p.skills || []).join(', ')}</textarea></div>
      <div class="field"><label for="experience">Experience</label><textarea id="experience" name="experience" rows="7" placeholder="Job title, Company, 2023 - Present\n- What you did and the result\n- Another achievement\n\nPrevious job title, Company, 2021 - 2023\n- ..."></textarea><p class="hint">Leave a blank line between jobs. The first line of each block is the heading.</p></div>
      <div class="field"><label for="projects">Projects</label><textarea id="projects" name="projects" rows="4" placeholder="Home SOC lab with Wazuh\n- Built detection rules for 10 attack techniques"></textarea></div>
      <div class="field"><label for="education">Education</label><textarea id="education" name="education" rows="3">${p.education || ''}</textarea></div>
      <div class="field"><label for="certifications">Certifications</label><textarea id="certifications" name="certifications" rows="2" placeholder="One per line, e.g. CompTIA Security+ (2025)"></textarea></div>
      <button class="btn btn-blue" type="submit">${icon('spark')} Generate resume</button>
    </form>
    <div class="stack" id="rOut"><div class="card empty"><b>Your resume preview appears here</b><p>Fill in your details and press Generate.</p></div></div>
  </div>`);

  const f = document.getElementById('rf');
  let model = null; let tpl = 'modern';
  const draw = () => {
    setHTML(document.getElementById('rOut'), html`
      <div class="card card-tight no-print">
        <div class="row between"><b>Preview</b>${model.source === 'ai' ? sourceBadge('ai') : html`<span class="source source-kw">${icon('file')} Template · AI not live yet</span>`}</div>
        <p class="small muted" style="margin:6px 0 10px">Click any highlighted text in the preview to edit it.${model.needs_review?.length ? ' Please check: ' + model.needs_review.join('; ') : ''}</p>
        <div class="tpl-pick" role="radiogroup" aria-label="Template">${[['modern', 'Modern'], ['classic', 'Classic'], ['compact', 'Compact']].map(([k, l]) => html`<label><input type="radio" name="tpl" value="${k}" ${tpl === k ? 'checked' : ''}> ${l}</label>`)}</div>
        <div class="row" style="margin-top:12px">
          <button class="btn btn-sm btn-blue" type="button" id="pdfBtn">${icon('download')} Download PDF</button>
          <button class="btn btn-sm btn-ghost" type="button" id="printBtn">Print</button>
          <button class="btn btn-sm btn-ghost" type="button" id="saveBtn">Save as my resume text</button>
          <button class="btn btn-sm btn-ghost" type="button" id="aiBtn" ${aiLive() ? '' : 'disabled title="AI is not connected yet"'}>${icon('spark')} Improve wording with AI${aiLive() ? '' : ' (not live yet)'}</button>
        </div>
      </div>
      ${resumeView(model, tpl)}`);
    const pv = document.getElementById('resume-preview');
    pv.addEventListener('input', e => { const el = e.target.closest('[data-p]'); if (el) setPath(model, el.dataset.p, el.textContent.trim()); });
    pv.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest('[data-p]')) { e.preventDefault(); e.target.blur(); } });
    document.querySelectorAll('[name=tpl]').forEach(r => r.onchange = () => { tpl = r.value; pv.className = 'resume t-' + tpl; });
    document.getElementById('pdfBtn').onclick = () => {
      const blob = resumePdf(model); const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = (model.name || 'resume').replace(/[^\w-]+/g, '_') + '_resume.pdf';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast('PDF downloaded. If nothing happened, use Print and choose "Save as PDF".');
    };
    document.getElementById('printBtn').onclick = () => { document.body.classList.add('printing-resume'); try { window.print(); } finally { setTimeout(() => document.body.classList.remove('printing-resume'), 500); } };
    document.getElementById('saveBtn').onclick = e => busy(e.currentTarget, async () => { try { await api.updateProfile({ resume_text: resumeText(model) }); toast('Saved to your profile as resume text. The match tools will use it.'); } catch (x) { toast(x.message, 'error'); } }, 'Saving');
    document.getElementById('aiBtn').onclick = e => busy(e.currentTarget, async () => {
      try { model = await runTool('resume', { profile: p, form: { ...formData(f) } }); draw(); toast('AI suggestions applied. Check every line before you use it.'); }
      catch (x) { toast(x.message, 'error'); }
    }, 'Improving');
  };

  f.addEventListener('submit', async e => {
    e.preventDefault(); clearErrors(f); const d = formData(f);
    if (d.full_name.length < 2) { fieldError(f, 'full_name', 'Enter your name.'); return; }
    if (!d.skills && !d.experience && !d.education) { fieldError(f, 'skills', 'Add at least your skills, experience or education.'); return; }
    await busy(f.querySelector('[type=submit]'), async () => {
      // The first build always uses the template so it is instant; "Improve wording with AI" sends it to the AI when live.
      const { composeResume } = await import('../services/analysis.js');
      model = composeResume(d); draw();
      api.saveMatch({ tool: 'resume', source: 'keyword', target: d.target_role || '' }).catch(() => {});
      document.getElementById('rOut').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 'Generating');
  });
}

