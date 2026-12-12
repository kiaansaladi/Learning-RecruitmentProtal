import { html, setHTML } from '../lib/dom.js';
import { icon, companyCard, jobCard, logoTile, demoPill, notice } from '../lib/ui.js';
import { companies, jobsByCompany, company } from '../services/store.js';
import { setQuery } from '../lib/router.js';

export async function list(app, { query, path }) {
  const all = companies();
  const industries = [...new Set(all.map(c => c.industry))].sort();
  setHTML(app, html`<div class="wrap page">
    <div class="page-head"><h1>Companies hiring in tech</h1><p>Explore employers across the UAE and GCC and see every role they have open. Companies marked Demo are sample employers for the prototype.</p></div>
    <form class="toolbar" id="coForm" role="search" aria-label="Search companies">
      <label class="grow"><span class="sr">Company name</span><input type="search" name="q" placeholder="Search companies by name" value="${query.get('q') || ''}"></label>
      <label><span class="sr">Industry</span><select name="ind" style="min-width:200px"><option value="">All industries</option>${industries.map(i => html`<option ${query.get('ind') === i ? 'selected' : ''}>${i}</option>`)}</select></label>
    </form>
    <p class="small muted" id="coCount" aria-live="polite"></p>
    <div class="grid g3" id="coGrid"></div></div>`);
  const form = document.getElementById('coForm');
  const draw = () => {
    const q = form.q.value.trim().toLowerCase(); const ind = form.ind.value;
    const p = new URLSearchParams(); if (q) p.set('q', form.q.value.trim()); if (ind) p.set('ind', ind); setQuery(path, p);
    const out = all.filter(c => (!q || c.name.toLowerCase().includes(q)) && (!ind || c.industry === ind));
    document.getElementById('coCount').textContent = `${out.length} ${out.length === 1 ? 'company' : 'companies'}`;
    setHTML(document.getElementById('coGrid'), out.length ? out.map(c => companyCard(c, jobsByCompany(c.id).length))
      : html`<div class="card empty" style="grid-column:1/-1"><b>No companies found</b><p>Try a different name or industry.</p></div>`);
  };
  form.addEventListener('input', draw); form.addEventListener('submit', e => { e.preventDefault(); draw(); });
  draw();
}

export async function profile(app, { params }) {
  const c = company(params[0]);
  if (!c) { setHTML(app, html`<div class="wrap page"><div class="card empty"><b>Company not found</b><a class="btn" href="#/companies">All companies</a></div></div>`); return; }
  const open = jobsByCompany(c.id);
  setHTML(app, html`<div class="wrap page">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="#/companies">${icon('back')} All companies</a></nav>
    <div class="card" style="margin-bottom:24px">
      <div class="job-head">${logoTile(c, 'lg')}<div class="grow"><h1 style="font-size:clamp(1.6rem,3vw,2.2rem);margin:0 0 4px">${c.name}</h1>
        <div class="row muted small"><span>${icon('building')} ${c.industry}</span><span>${icon('pin')} ${c.city}, ${c.country}</span>${c.size ? html`<span>${icon('user')} ${c.size} employees</span>` : ''}${c.founded ? html`<span>Founded ${c.founded}</span>` : ''}</div></div>${demoPill(c)}</div>
      <p style="margin:16px 0 0;max-width:75ch">${c.description}</p>
      ${c.is_demo ? html`<div style="margin-top:14px">${notice('warn', 'Demo company created for the prototype. It is not a real employer.')}</div>` : ''}
    </div>
    <div class="section-head"><div><h2>${open.length} open ${open.length === 1 ? 'job' : 'jobs'} at ${c.name}</h2></div></div>
    ${open.length ? html`<div class="grid g2">${open.map(jobCard)}</div>` : html`<div class="card empty"><b>No open jobs right now</b><p>Check back soon.</p></div>`}
  </div>`);
}
