import { html, setHTML, salary, ago, fmtDate, toast } from '../lib/dom.js';
import { icon, jobCard, logoTile, demoPill, certName, notice, visaLabel, statusLabel } from '../lib/ui.js';
import { jobs, job as getJob, company, isSaved, application, user, categoryName, jobsByCompany } from '../services/store.js';
import { CATEGORIES, WORK_MODES, EMPLOYMENT_TYPES, LEVELS, LEVEL_YEARS } from '../data/jobs.js';
import { CERTS } from '../data/certifications.js';
import { setQuery, loginFirst } from '../lib/router.js';

const PAGE = 9;
const LIST_KEYS = ['cat', 'mode', 'type', 'level', 'cert', 'loc'];

function readFilters(q) {
  const f = { q: q.get('q') || '', kw: q.get('kw') || '', visa: q.get('visa') === '1', min: q.get('min') || '', max: q.get('max') || '', sort: q.get('sort') || 'new' };
  for (const k of LIST_KEYS) f[k] = (q.get(k) || '').split(',').filter(Boolean);
  return f;
}
function toQuery(f) {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q); if (f.kw) p.set('kw', f.kw);
  for (const k of LIST_KEYS) if (f[k].length) p.set(k, f[k].join(','));
  if (f.visa) p.set('visa', '1'); if (f.min) p.set('min', f.min); if (f.max) p.set('max', f.max);
  if (f.sort !== 'new') p.set('sort', f.sort);
  return p;
}

const words = s => s.toLowerCase().split(/\s+/).filter(Boolean);
function haystack(j) {
  return [j.title, j.company?.name, j.company?.industry, j.city, j.country, j.summary, categoryName(j.category), j.skills.join(' '), j.certifications.map(certName).join(' '), j.employment_type, j.work_mode].join(' ').toLowerCase();
}

export function filterJobs(all, f) {
  const qw = words(f.q), kw = words(f.kw);
  let out = all.filter(j => {
    const h = haystack(j);
    if (qw.length && !qw.every(w => h.includes(w))) return false;
    if (kw.length && !kw.every(w => h.includes(w))) return false;
    if (f.cat.length && !f.cat.includes(j.category)) return false;
    if (f.mode.length && !f.mode.includes(j.work_mode)) return false;
    if (f.type.length && !f.type.includes(j.employment_type)) return false;
    if (f.level.length && !f.level.includes(j.experience_level)) return false;
    if (f.loc.length && !f.loc.includes(j.city)) return false;
    if (f.cert.length && !f.cert.some(c => j.certifications.includes(c))) return false;
    if (f.visa && !j.visa_sponsorship) return false;
    if (f.min && j.salary_max < Number(f.min)) return false;
    if (f.max && j.salary_min > Number(f.max)) return false;
    return true;
  });
  const sorts = { new: (a, b) => a.days_ago - b.days_ago, high: (a, b) => b.salary_max - a.salary_max, low: (a, b) => a.salary_min - b.salary_min };
  return out.sort(sorts[f.sort] || sorts.new);
}

function checks(name, items, selected, all, key) {
  return html`<fieldset><legend>${name}</legend>${items.map(([value, label]) => {
    const n = all.filter(j => key(j) === value || (Array.isArray(key(j)) && key(j).includes(value))).length;
    return html`<label class="check"><input type="checkbox" name="${name}" data-k="${name}" value="${value}" ${selected.includes(value) ? 'checked' : ''}> ${label}<span class="n">${n}</span></label>`;
  })}</fieldset>`;
}

function renderBoard(app, { query, path }, opts = {}) {
  const all = jobs();
  const f = readFilters(query);
  if (opts.visaOnly) f.visa = true;
  let shown = PAGE;
  const cities = [...new Set(all.map(j => j.city))].sort();
  const KEYS = { Category: 'cat', 'Work mode': 'mode', 'Employment type': 'type', 'Experience level': 'level', Certification: 'cert', Location: 'loc' };

  setHTML(app, html`<div class="wrap page">
    ${opts.visaOnly ? html`<div class="page-head"><span class="kicker">UAE visa jobs</span><h1>Jobs with UAE visa sponsorship</h1><p>Every job on this page says the employer sponsors the employment visa, Emirates ID and medical test. Check each listing for family sponsorship and other details, and read <a href="#/resources/uae-work-visa-basics">UAE Work Visa Basics</a> first.</p></div>`
      : html`<div class="page-head"><h1>Find IT jobs in the UAE and GCC</h1><p>Search by title, skill, keyword, company or city, then narrow down with the filters. All filters work together.</p></div>`}
    <form class="search search-board" id="boardSearch" role="search" aria-label="Search jobs">
      <label><span>Job title or skill</span><input name="q" type="search" value="${f.q}" placeholder="e.g. Penetration Tester, Python"></label>
      <label><span>Keyword, company or city</span><input name="kw" type="search" value="${f.kw}" placeholder="e.g. FalconShield, Dubai, PCI"></label>
      <button class="btn btn-blue" type="submit">${icon('search')} Search</button>
    </form>
    <div class="layout">
      <aside>
        <button class="btn btn-ghost btn-block filters-toggle" type="button" id="filtersToggle" aria-expanded="false" aria-controls="filters">Show filters</button>
        <form class="card filters sticky" id="filters" aria-label="Filters">
          <div class="row between" style="margin-bottom:12px"><b>Filters</b><button class="linkbtn small" type="button" id="clearAll">Clear all</button></div>
          ${opts.visaOnly ? '' : html`<fieldset><legend>Visa</legend><label class="check"><input type="checkbox" name="visa" ${f.visa ? 'checked' : ''}> UAE visa sponsorship<span class="n">${all.filter(j => j.visa_sponsorship).length}</span></label></fieldset>`}
          ${checks('Category', CATEGORIES.map(c => [c.id, c.name]), f.cat, all, j => j.category)}
          ${checks('Location', cities.map(c => [c, c]), f.loc, all, j => j.city)}
          ${checks('Work mode', WORK_MODES.map(m => [m, m]), f.mode, all, j => j.work_mode)}
          ${checks('Employment type', EMPLOYMENT_TYPES.map(m => [m, m]), f.type, all, j => j.employment_type)}
          ${checks('Experience level', LEVELS.map(m => [m, `${m} (${LEVEL_YEARS[m]})`]), f.level, all, j => j.experience_level)}
          <fieldset><legend>Salary (AED per month)</legend><div class="fg2" style="gap:8px">
            <label class="field" style="margin:0"><span class="small">Minimum</span><input type="number" name="min" min="0" step="1000" inputmode="numeric" value="${f.min}" placeholder="Any"></label>
            <label class="field" style="margin:0"><span class="small">Maximum</span><input type="number" name="max" min="0" step="1000" inputmode="numeric" value="${f.max}" placeholder="Any"></label>
          </div><p class="field-err" id="salErr" hidden></p></fieldset>
          ${checks('Certification', CERTS.map(c => [c.id, c.name]), f.cert, all, j => j.certifications)}
        </form>
      </aside>
      <section aria-labelledby="resultsH">
        <div class="toolbar"><h2 id="resultsH" class="grow" style="font-size:1.05rem;margin:0" aria-live="polite"></h2>
          <label class="row small"><span>Sort</span><select id="sort" style="width:auto;min-height:38px"><option value="new">Newest</option><option value="high">Highest salary</option><option value="low">Lowest salary</option></select></label></div>
        <div class="active-filters" id="chips"></div>
        <div class="grid g2" id="results"></div>
        <div class="center" style="margin-top:20px"><button class="btn btn-ghost" id="more" type="button" hidden>Load more jobs</button></div>
      </section>
    </div></div>`);

  const form = document.getElementById('filters');
  const sort = document.getElementById('sort'); sort.value = f.sort;

  function collect() {
    const fd = new FormData(form);
    const nf = { ...f, cat: fd.getAll('Category'), loc: fd.getAll('Location'), mode: fd.getAll('Work mode'), type: fd.getAll('Employment type'), level: fd.getAll('Experience level'), cert: fd.getAll('Certification'),
      visa: opts.visaOnly ? true : fd.get('visa') === 'on', min: String(fd.get('min') || '').trim(), max: String(fd.get('max') || '').trim(), sort: sort.value };
    const s = document.getElementById('boardSearch'); nf.q = s.q.value.trim(); nf.kw = s.kw.value.trim();
    return nf;
  }

  function draw(reset = true) {
    Object.assign(f, collect());
    const err = document.getElementById('salErr');
    if (f.min && f.max && Number(f.min) > Number(f.max)) { err.textContent = 'Minimum salary is higher than the maximum.'; err.hidden = false; } else err.hidden = true;
    if (reset) shown = PAGE;
    const p = toQuery(f); if (opts.visaOnly) p.delete('visa');
    setQuery(path, p);
    const list = filterJobs(all, f);
    document.getElementById('resultsH').textContent = `${list.length} ${list.length === 1 ? 'job' : 'jobs'} found`;
    setHTML(document.getElementById('results'), list.length ? list.slice(0, shown).map(jobCard)
      : html`<div class="card empty" style="grid-column:1/-1"><b>No jobs match these filters</b><p>Try removing a filter or searching for a broader term.</p><button class="btn btn-ghost" type="button" data-clear>Clear all filters</button></div>`);
    const more = document.getElementById('more');
    more.hidden = list.length <= shown; more.textContent = `Load more jobs (${list.length - shown} more)`;
    // active filter chips
    const chips = [];
    if (f.q) chips.push(['q', '', `“${f.q}”`]); if (f.kw) chips.push(['kw', '', `“${f.kw}”`]);
    if (f.visa && !opts.visaOnly) chips.push(['visa', '', 'Visa sponsored']);
    for (const [label, k] of Object.entries(KEYS)) for (const v of f[k]) chips.push([k, v, k === 'cat' ? categoryName(v) : k === 'cert' ? certName(v) : v]);
    if (f.min) chips.push(['min', '', `From AED ${Number(f.min).toLocaleString()}`]); if (f.max) chips.push(['max', '', `Up to AED ${Number(f.max).toLocaleString()}`]);
    setHTML(document.getElementById('chips'), chips.map(([k, v, label]) => html`<button type="button" class="chip" data-chip="${k}" data-v="${v}" aria-label="Remove filter ${label}">${label} <span aria-hidden="true">×</span></button>`));
  }

  function clearAll() {
    form.reset(); form.querySelectorAll('input[type=checkbox]').forEach(i => { i.checked = false; }); form.querySelectorAll('input[type=number]').forEach(i => { i.value = ''; });
    const s = document.getElementById('boardSearch'); s.q.value = ''; s.kw.value = '';
    draw();
  }

  form.addEventListener('change', () => draw());
  form.addEventListener('submit', e => { e.preventDefault(); draw(); });
  sort.addEventListener('change', () => draw());
  document.getElementById('boardSearch').addEventListener('submit', e => { e.preventDefault(); draw(); });
  document.getElementById('clearAll').addEventListener('click', clearAll);
  document.getElementById('more').addEventListener('click', () => { shown += PAGE; draw(false); });
  document.getElementById('filtersToggle').addEventListener('click', e => { const open = form.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', String(open)); e.currentTarget.textContent = open ? 'Hide filters' : 'Show filters'; });
  app.addEventListener('click', onChip);
  function onChip(e) {
    if (e.target.closest('[data-clear]')) { clearAll(); return; }
    const c = e.target.closest('[data-chip]'); if (!c) return;
    const k = c.dataset.chip, v = c.dataset.v;
    if (k === 'q' || k === 'kw') document.getElementById('boardSearch')[k].value = '';
    else if (k === 'visa') form.visa.checked = false;
    else if (k === 'min' || k === 'max') form[k].value = '';
    else { const name = Object.keys(KEYS).find(n => KEYS[n] === k); const box = form.querySelector(`input[data-k="${name}"][value="${CSS.escape(v)}"]`); if (box) box.checked = false; }
    draw();
  }
  draw();
  return () => app.removeEventListener('click', onChip);
}

export const list = (app, ctx) => renderBoard(app, ctx);
export const visaList = (app, ctx) => renderBoard(app, ctx, { visaOnly: true });

export async function detail(app, { params }) {
  const j = getJob(params[0]);
  if (!j) { setHTML(app, html`<div class="wrap page"><div class="card empty"><b>This job is no longer available</b><p>It may have been filled or removed.</p><a class="btn" href="#/jobs">Back to all jobs</a></div></div>`); return; }
  const c = j.company; const applied = application(j.id); const saved = isSaved(j.id);
  const more = jobsByCompany(j.company_id).filter(x => x.id !== j.id).slice(0, 3);
  document.title = `${j.title} at ${c?.name} · TEQFIN Careers`;

  setHTML(app, html`<div class="wrap page">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="#/jobs">${icon('back')} Back to all jobs</a><span>/</span><a href="#/jobs?cat=${j.category}">${categoryName(j.category)}</a></nav>
    <div class="layout-r">
      <article class="card detail">
        <div class="job-head">${logoTile(c, 'lg')}<div class="grow"><h1 style="font-size:clamp(1.6rem,3vw,2.2rem);margin:0 0 4px">${j.title}</h1>
          <div class="muted"><a href="#/company/${c?.id}">${c?.name}</a> · ${j.city}, ${j.country}</div>
          <div class="row" style="margin-top:8px">${demoPill(j)}<span class="pill">${categoryName(j.category)}</span><span class="pill">Posted ${ago(j.posted_at).toLowerCase()} (${fmtDate(j.posted_at)})</span></div></div></div>
        ${j.is_demo ? html`<div style="margin-top:16px">${notice('warn', 'This is a demo listing created for the prototype. The company and role are not real.')}</div>` : ''}
        <h2>About the role</h2><p>${j.summary}</p>
        <h2>Responsibilities</h2><ul>${j.responsibilities.map(r => html`<li>${r}</li>`)}</ul>
        <h2>Required qualifications</h2><ul>${j.qualifications.map(r => html`<li>${r}</li>`)}</ul>
        <h2>Skills</h2><div class="tags">${j.skills.map(s => html`<span class="tag">${s}</span>`)}</div>
        <h2>Certifications</h2>${j.certifications.length ? html`<ul>${j.certifications.map(id => { const ce = CERTS.find(x => x.id === id); return html`<li><a href="#/certifications?q=${encodeURIComponent(ce?.name || id)}">${ce?.name || id}</a> <span class="muted small">(${ce?.provider}, ${ce?.level})</span></li>`; })}</ul><p class="small muted">Employers usually treat listed certifications as preferred, not mandatory. Check with the employer.</p>` : html`<p class="muted">No specific certifications listed.</p>`}
        <h2>Salary and experience</h2>
        <dl class="facts">
          <div><dt>Salary</dt><dd>${salary(j)}</dd></div>
          <div><dt>Experience</dt><dd>${j.experience_level} · ${LEVEL_YEARS[j.experience_level]}</dd></div>
          <div><dt>Work location</dt><dd>${j.city}, ${j.country} · ${j.work_mode}</dd></div>
          <div><dt>Employment type</dt><dd>${j.employment_type}</dd></div>
        </dl>
        <h2>Visa sponsorship</h2>
        <p>${visaLabel(j)}</p><p>${j.visa_notes}</p>
        <p class="small muted">Never pay an employer or agent for a UAE work visa. <a href="#/resources/avoid-job-scams">How to avoid job scams</a>.</p>
        <h2>About ${c?.name}</h2><p>${c?.description}</p><a href="#/company/${c?.id}">See all jobs at ${c?.name} ${icon('arrow')}</a>
      </article>
      <aside class="sticky stack">
        <div class="card actions">
          <div class="job-salary" style="font-size:1.1rem">${salary(j)}</div>
          <div class="small muted">${j.employment_type} · ${j.work_mode} · ${j.experience_level}</div>
          ${applied ? html`<div class="notice notice-ok">${icon('check')}<div><p><b>You applied on ${fmtDate(applied.created_at)}.</b></p><p>Status: ${statusLabel(applied.status)}</p></div></div><a class="btn btn-ghost" href="#/account/applications">Track my application</a>`
            : html`<a class="btn btn-blue" href="#/apply/${j.id}" id="applyBtn">Apply Now</a>`}
          <button class="btn btn-ghost" type="button" data-save="${j.id}" aria-pressed="${saved}">${icon('bookmark')}<span> ${saved ? 'Saved' : 'Save job'}</span></button>
          <button class="btn btn-ghost" type="button" id="shareBtn">${icon('share')} Share job</button>
          <input id="shareBox" type="text" readonly hidden aria-label="Link to this job">
          <a class="btn btn-ghost" href="#/tools/match?job=${j.id}">${icon('target')} Check My AI Match %</a>
          <a class="btn btn-ghost" href="#/jobs">${icon('back')} Back to All Jobs</a>
        </div>
        ${more.length ? html`<div class="card card-tight"><b class="small">More at ${c?.name}</b><div class="list">${more.map(m => html`<a class="list-item" style="text-decoration:none;color:inherit" href="#/job/${m.id}"><span class="grow"><b class="small">${m.title}</b><br><span class="small muted">${m.city} · ${salary(m)}</span></span></a>`)}</div></div>` : ''}
      </aside>
    </div></div>`);

  // The save button's label lives in the last span so the shared handler can update it.
  document.getElementById('shareBtn').addEventListener('click', async () => {
    const url = location.href.split('#')[0] + '#/job/' + j.id;
    try {
      if (navigator.share) { await navigator.share({ title: `${j.title} at ${c?.name}`, url }); return; }
      await navigator.clipboard.writeText(url); toast('Job link copied to your clipboard.');
    } catch (e) {
      if (e?.name === 'AbortError') return;
      const box = document.getElementById('shareBox');
      box.hidden = false; box.value = url; box.focus(); box.select();
      toast('Copy the link shown under the Share button.');
    }
  });
  const ab = document.getElementById('applyBtn');
  if (ab) ab.addEventListener('click', e => { if (!user()) { e.preventDefault(); loginFirst('apply/' + j.id, 'Log in or create an account to apply.'); } });
  return () => { document.title = 'TEQFIN Careers · IT jobs in the UAE and GCC'; };
}

