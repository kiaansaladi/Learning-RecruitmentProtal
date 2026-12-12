import { html, setHTML } from '../lib/dom.js';
import { icon, jobCard } from '../lib/ui.js';
import { jobs, companies, user } from '../services/store.js';
import { CATEGORIES } from '../data/jobs.js';
import { RESOURCES } from '../data/resources.js';
import { aiLive } from '../services/ai.js';
import { go } from '../lib/router.js';

export async function render(app) {
  const all = jobs();
  const featured = [...all].sort((a, b) => (b.visa_sponsorship - a.visa_sponsorship) || (a.days_ago - b.days_ago)).slice(0, 6);
  const cities = [...new Set(all.map(j => j.city))].sort();
  const visaCount = all.filter(j => j.visa_sponsorship).length;
  const counts = {}; for (const j of all) counts[j.city] = (counts[j.city] || 0) + 1;

  setHTML(app, html`
  <section class="hero">
    <div class="wrap hero-grid">
      <div>
        <span class="kicker">IT careers · UAE and GCC</span>
        <h1>Find your next <em>tech role</em> in the Gulf.</h1>
        <p class="lead">Search cybersecurity, FinTech, AI, cloud and software jobs. See salary in AED, visa sponsorship and the certifications employers ask for, then check your match before you apply.</p>
        <form class="search" id="heroSearch" role="search" aria-label="Search jobs">
          <label><span>Job title or skill</span><input name="q" type="search" placeholder="e.g. SOC Analyst, Kubernetes" autocomplete="off"></label>
          <label><span>Keyword or company</span><input name="kw" type="search" placeholder="e.g. FinTech, DunePay" autocomplete="off"></label>
          <label><span>Location</span><select name="loc"><option value="">Anywhere</option>${cities.map(c => html`<option>${c}</option>`)}</select></label>
          <button class="btn btn-blue" type="submit">${icon('search')} Search Jobs</button>
        </form>
        <div class="stats" aria-label="Site numbers">
          <div><b>${all.length}</b><span>open roles</span></div>
          <div><b>${companies().length}</b><span>employers</span></div>
          <div><b>${visaCount}</b><span>with UAE visa sponsorship</span></div>
        </div>
      </div>
      <div class="globe-box" id="globe" aria-hidden="true"></div>
    </div>
  </section>

  <section class="section" aria-labelledby="featH">
    <div class="wrap">
      <div class="section-head"><div><span class="kicker">Featured</span><h2 id="featH">Featured opportunities</h2><p>Recent roles, visa-sponsored first. Listings marked Demo are sample data.</p></div><a class="btn btn-ghost" href="#/jobs">View all jobs ${icon('arrow')}</a></div>
      <div class="grid g3">${featured.map(jobCard)}</div>
    </div>
  </section>

  <section class="section" aria-labelledby="catH">
    <div class="wrap">
      <div class="section-head"><div><span class="kicker">Browse</span><h2 id="catH">Jobs by category</h2></div></div>
      <div class="grid g3">${CATEGORIES.map(c => html`<a class="card cat" href="#/jobs?cat=${c.id}"><b>${c.name}</b><span class="small muted">${c.blurb}</span><span class="count">${all.filter(j => j.category === c.id).length} roles →</span></a>`)}</div>
    </div>
  </section>

  <section class="section" aria-labelledby="aiH">
    <div class="wrap">
      <div class="ai-band">
        <div>
          <span class="kicker" style="color:#c9d6ff">AI career assistance</span>
          <h2 id="aiH">Know where you stand before you apply.</h2>
          <p>Build a resume, see how well you match a job, find your skill gaps and get certification advice based on your own profile.</p>
          <p class="small" style="background:rgba(0,0,0,.18);padding:10px 12px;border-radius:10px">${aiLive() ? 'AI analysis is live. Your resume is sent to the AI provider only when you run a tool.' : 'AI not live yet: the tools work today using keyword analysis of your profile and resume, and every result says so. Full AI analysis switches on once an AI service is connected.'}</p>
          <a class="btn btn-light" href="#/tools">Open the career tools ${icon('arrow')}</a>
        </div>
        <div class="grid g2">
          <a class="tool" href="#/tools/resume"><b>Resume Builder</b><span>Turn your details into a clean one-page CV and download it as a PDF.</span></a>
          <a class="tool" href="#/tools/match"><b>Job Match Score</b><span>Your match percentage, matching and missing skills for any job.</span></a>
          <a class="tool" href="#/tools/gap"><b>Skill Gap Analysis</b><span>What to learn next for your target role, with a roadmap.</span></a>
          <a class="tool" href="#/tools/certs"><b>Certification Advice</b><span>The certifications that fit your skills and goals.</span></a>
        </div>
      </div>
    </div>
  </section>

  <section class="section" aria-labelledby="resH">
    <div class="wrap">
      <div class="section-head"><div><span class="kicker">Resources</span><h2 id="resH">Career resources</h2><p>Practical guides for working in the UAE, with links to official sources.</p></div><a class="btn btn-ghost" href="#/resources">All resources ${icon('arrow')}</a></div>
      <div class="grid g3">${RESOURCES.slice(0, 3).map(r => html`<a class="card tool-card" href="#/resources/${r.slug}"><span class="mono muted">${r.tag} · ${r.minutes} min read</span><b>${r.title}</b><span class="small muted">${r.summary}</span></a>`)}</div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="cta">
        <div><h2>${user() ? 'Pick up where you left off.' : 'Create your free job seeker account.'}</h2><p>${user() ? 'Your saved jobs, applications and match results are in your dashboard.' : 'Save jobs, upload your resume once, apply in a few clicks and track every application.'}</p></div>
        <div class="row">${user() ? html`<a class="btn btn-light" href="#/account">Go to my dashboard</a>` : html`<a class="btn btn-light" href="#/register">Create account</a><a class="btn btn-ghost" style="color:#fff;border-color:#555" href="#/visa-jobs">Browse visa jobs</a>`}</div>
      </div>
    </div>
  </section>`);

  document.getElementById('heroSearch').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target); const p = new URLSearchParams();
    for (const k of ['q', 'kw', 'loc']) { const v = String(f.get(k) || '').trim(); if (v) p.set(k, v); }
    go('jobs' + (p.toString() ? '?' + p : ''));
  });

  // The globe is decorative and optional: if it fails to load, the page works without it.
  let stop = null; const el = document.getElementById('globe');
  import('../globe.js').then(m => { if (el.isConnected) stop = m.mount(el, counts); }).catch(() => el.classList.add('globe-off'));
  return () => { if (typeof stop === 'function') stop(); };
}
