// Reusable view pieces: icons, job cards, company tiles, status labels, notices.
import { html, raw, salary, ago, initials } from './dom.js';
import { isSaved, application, categoryName } from '../services/store.js';
import { CERTS } from '../data/certifications.js';
import { LEVEL_YEARS } from '../data/jobs.js';

const P = {
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  money: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M7 9.5v5M17 9.5v5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18"/>',
  home: '<path d="M4 11.5 12 5l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  visa: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 16h6"/>',
  bookmark: '<path d="M6 4h12v17l-6-4-6 4z"/>',
  share: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.3 10.8 7.4-4M8.3 13.2l7.4 4"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.4"/>',
  warn: '<path d="M12 4 2.8 20h18.4z"/><path d="M12 10v4.5M12 17.3v.4"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  file: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  user: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c1.2-4 4-6 7.5-6s6.3 2 7.5 6"/>',
  building: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10.5 21v-3h3v3"/>',
  award: '<circle cx="12" cy="9" r="5.5"/><path d="m8.5 13.5-1.5 7.5 5-2.5 5 2.5-1.5-7.5"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4"/>',
  download: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
  logout: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>'
};
export const icon = (name, label) => raw(`<svg class="ico" viewBox="0 0 24 24" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${P[name] || ''}</svg>`);

export const logoTile = (c, size = '') => html`<span class="logo-tile ${size}" style="background:${raw(/^#[0-9a-f]{3,8}$/i.test(c?.color || '') ? c.color : '#232323')}" aria-hidden="true">${initials(c?.name)}</span>`;

export const demoPill = (item) => item?.is_demo ? html`<span class="pill pill-demo" title="Sample listing for the prototype, not a real opening">Demo</span>` : '';

export const certName = id => (CERTS.find(c => c.id === id) || {}).name || id;
export const certShort = id => { const n = certName(id); const m = n.match(/\(([^)]+)\)/); return m ? m[1] : n.replace(/^Microsoft |^AWS Certified |^Google Cloud Professional /, ''); };

export const STATUS = { pending: 'Pending', under_review: 'Under Review', shortlisted: 'Shortlisted', interview: 'Interview', rejected: 'Rejected' };
export const statusLabel = s => html`<span class="status st-${s}">${STATUS[s] || s}</span>`;

export const notice = (kind, ...paras) => html`<div class="notice notice-${kind}">${icon(kind === 'warn' ? 'warn' : kind === 'ok' ? 'check' : 'info')}<div>${paras.map(p => html`<p>${p}</p>`)}</div></div>`;

export const visaLabel = j => j.visa_sponsorship
  ? html`<span class="visa-yes">${icon('visa')} UAE visa sponsored</span>`
  : html`<span class="visa-no">${icon('visa')} No visa sponsorship</span>`;

export function jobCard(j) {
  const saved = isSaved(j.id); const applied = application(j.id);
  return html`<article class="card job" data-job="${j.id}">
    <div class="job-head">
      ${logoTile(j.company)}
      <div class="grow">
        <h3 class="job-title"><a href="#/job/${j.id}">${j.title}</a></h3>
        <div class="job-co">${j.company?.name} · ${categoryName(j.category)}</div>
      </div>
      ${demoPill(j)}
    </div>
    <div class="job-meta">
      <span>${icon('pin')} ${j.city}, ${j.country}</span>
      <span class="job-salary">${icon('money')} ${salary(j)}</span>
      <span>${icon('brief')} ${j.employment_type} · ${j.work_mode}</span>
      <span>${icon('chart')} ${j.experience_level} (${LEVEL_YEARS[j.experience_level]})</span>
      ${visaLabel(j)}
    </div>
    <div class="tags" aria-label="Required skills">${j.skills.slice(0, 5).map(s => html`<span class="tag">${s}</span>`)}</div>
    ${j.certifications.length ? html`<div class="small muted"><span class="mono">Certs</span> ${j.certifications.map(certShort).join(', ')}</div>` : ''}
    <div class="job-foot">
      <span class="small muted">${icon('clock')} Posted ${ago(j.posted_at).toLowerCase()}${applied ? html` · <b class="visa-yes">Applied</b>` : ''}</span>
      <span class="row">
        <button class="save-btn" type="button" data-save="${j.id}" aria-pressed="${saved}" aria-label="${saved ? 'Remove from saved jobs' : 'Save job'}: ${j.title}">${icon('bookmark')}</button>
        <a class="btn btn-sm btn-ghost" href="#/job/${j.id}">View details</a>
      </span>
    </div>
  </article>`;
}

export function companyCard(c, openCount) {
  return html`<article class="card job">
    <div class="job-head">${logoTile(c)}<div class="grow"><h3 class="job-title"><a href="#/company/${c.id}">${c.name}</a></h3><div class="job-co">${c.industry}</div></div>${demoPill(c)}</div>
    <p class="small muted" style="margin:0">${c.description}</p>
    <div class="job-foot"><span class="small muted">${icon('pin')} ${c.city}, ${c.country}</span><span class="pill pill-blue">${openCount} open ${openCount === 1 ? 'job' : 'jobs'}</span></div>
  </article>`;
}

export function sourceBadge(source) {
  return source === 'ai'
    ? html`<span class="source source-ai">${icon('spark')} AI analysis</span>`
    : html`<span class="source source-kw" title="AI is not connected yet. This result comes from matching keywords in your profile and resume against the job data.">${icon('search')} Keyword analysis · AI not live yet</span>`;
}

export function ring(score) {
  const c = score >= 75 ? 'var(--green)' : score >= 50 ? 'var(--blue)' : score >= 30 ? '#d08700' : 'var(--red)';
  return html`<div class="ring" style="--p:${Number(score)};--c:${raw(c)}" role="img" aria-label="${score} percent match"><b>${score}%</b></div>`;
}
export function bar(pct, color) { return html`<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${Number(pct)}%;${raw(color ? '--c:' + color : '')}"></i></div>`; }
