import { html, setHTML, safeUrl } from '../lib/dom.js';
import { icon } from '../lib/ui.js';
import { CERTS, CERT_DOMAINS, CERT_LEVELS } from '../data/certifications.js';
import { jobs } from '../services/store.js';
import { setQuery } from '../lib/router.js';

export async function list(app, { query, path }) {
  setHTML(app, html`<div class="wrap page">
    <div class="page-head"><h1>Certifications directory</h1><p>The certifications Gulf employers ask for most, grouped by technology domain. Every card links to the provider's official website for current exam details and fees.</p></div>
    <form class="toolbar" id="cForm" role="search" aria-label="Search certifications">
      <label class="grow"><span class="sr">Search</span><input type="search" name="q" placeholder="Search by name, provider, skill or job role" value="${query.get('q') || ''}"></label>
      <label><span class="sr">Domain</span><select name="domain"><option value="">All domains</option>${CERT_DOMAINS.map(d => html`<option value="${d.id}" ${query.get('domain') === d.id ? 'selected' : ''}>${d.name}</option>`)}</select></label>
      <label><span class="sr">Level</span><select name="level"><option value="">All levels</option>${CERT_LEVELS.map(l => html`<option ${query.get('level') === l ? 'selected' : ''}>${l}</option>`)}</select></label>
    </form>
    <div id="cOut" aria-live="polite"></div>
    <div class="card" style="margin-top:28px"><div class="row between"><div><b>Not sure which one to take?</b><p class="small muted" style="margin:0">Get recommendations based on your skills, experience and target role.</p></div><a class="btn btn-blue" href="#/tools/certs">Get certification advice</a></div></div>
  </div>`);
  const form = document.getElementById('cForm');
  const all = jobs();
  const draw = () => {
    const q = form.q.value.trim().toLowerCase(), d = form.domain.value, l = form.level.value;
    const p = new URLSearchParams(); if (q) p.set('q', form.q.value.trim()); if (d) p.set('domain', d); if (l) p.set('level', l); setQuery(path, p);
    const match = c => (!d || c.domain === d) && (!l || c.level === l) && (!q || [c.name, c.provider, c.description, ...c.skills, ...c.roles].join(' ').toLowerCase().includes(q));
    const groups = CERT_DOMAINS.map(dom => ({ dom, items: CERTS.filter(c => c.domain === dom.id && match(c)) })).filter(g => g.items.length);
    setHTML(document.getElementById('cOut'), groups.length ? groups.map(g => html`
      <section class="section" style="padding:12px 0 20px" aria-labelledby="d-${g.dom.id}">
        <h2 id="d-${g.dom.id}" style="font-size:1.3rem">${g.dom.name}</h2>
        <div class="grid g3">${g.items.map(c => {
          const n = all.filter(j => j.certifications.includes(c.id)).length;
          return html`<article class="card" style="display:flex;flex-direction:column;gap:10px">
            <div class="row between"><span class="mono muted">${c.provider}</span><span class="pill ${c.level === 'Foundation' ? 'pill-green' : c.level === 'Expert' ? 'pill-violet' : 'pill-blue'}">${c.level}</span></div>
            <h3 style="margin:0">${c.name}</h3>
            <p class="small muted" style="margin:0">${c.description}</p>
            <div><span class="mono muted">Skills covered</span><div class="tags" style="margin-top:6px">${c.skills.map(s => html`<span class="tag">${s}</span>`)}</div></div>
            <div class="small"><span class="mono muted">Related roles</span><br>${c.roles.join(', ')}</div>
            <div class="job-foot" style="margin-top:auto">
              ${n ? html`<a class="small" href="#/jobs?cert=${c.id}">${n} ${n === 1 ? 'job asks' : 'jobs ask'} for it</a>` : html`<span class="small muted">No current jobs list it</span>`}
              <a class="btn btn-sm btn-ghost" href="${safeUrl(c.url)}" target="_blank" rel="noopener noreferrer">Official site ${icon('ext')}<span class="sr"> (opens in a new tab)</span></a>
            </div>
          </article>`; })}</div>
      </section>`) : html`<div class="card empty"><b>No certifications match</b><p>Try another search term or clear the filters.</p></div>`);
  };
  form.addEventListener('input', draw); form.addEventListener('submit', e => { e.preventDefault(); draw(); });
  draw();
}
