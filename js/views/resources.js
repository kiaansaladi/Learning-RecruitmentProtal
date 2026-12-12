import { html, setHTML, safeUrl } from '../lib/dom.js';
import { icon, notice } from '../lib/ui.js';
import { RESOURCES } from '../data/resources.js';
import { api } from '../services/store.js';
import { aiLive } from '../services/ai.js';
import { CONFIG } from '../config.js';

export async function list(app) {
  setHTML(app, html`<div class="wrap page">
    <div class="page-head"><h1>Career resources</h1><p>Practical guides for finding and starting tech work in the UAE. Each one links to official government or provider sources, because rules and fees change.</p></div>
    <div class="grid g3">${RESOURCES.map(r => html`<a class="card tool-card" href="#/resources/${r.slug}"><span class="mono muted">${r.tag} · ${r.minutes} min read</span><h2 style="font-size:1.2rem;margin:4px 0">${r.title}</h2><span class="small muted">${r.summary}</span><span class="small" style="margin-top:auto;color:var(--blue)">Read the guide →</span></a>`)}</div>
  </div>`);
}

const block = b => b.h ? html`<h2>${b.h}</h2>` : b.p ? html`<p>${b.p}</p>` : b.list ? html`<ul>${b.list.map(x => html`<li>${x}</li>`)}</ul>`
  : b.steps ? html`<ol>${b.steps.map(x => html`<li>${x}</li>`)}</ol>` : b.note ? html`<p class="note">${b.note}</p>` : '';

export async function article(app, { params }) {
  const r = RESOURCES.find(x => x.slug === params[0]);
  if (!r) { setHTML(app, html`<div class="wrap page"><div class="card empty"><b>Guide not found</b><a class="btn" href="#/resources">All resources</a></div></div>`); return; }
  const others = RESOURCES.filter(x => x !== r).slice(0, 3);
  setHTML(app, html`<div class="wrap page"><div class="layout-r">
    <article class="article">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="#/resources">${icon('back')} All resources</a></nav>
      <span class="mono muted">${r.tag} · ${r.minutes} min read</span>
      <h1 style="font-size:clamp(1.8rem,3.4vw,2.6rem)">${r.title}</h1>
      <p class="muted" style="font-size:1.1rem">${r.summary}</p>
      ${r.body.map(block)}
      <h2>Official resources</h2>
      <ul class="links">${r.links.map(l => html`<li><a class="ext" href="${safeUrl(l.url)}" target="_blank" rel="noopener noreferrer">${l.label}<span class="sr"> (opens in a new tab)</span></a></li>`)}</ul>
      <p class="small muted">General guidance only, not legal advice. Last reviewed December 2026.</p>
    </article>
    <aside class="sticky stack"><div class="card card-tight"><b class="small">More guides</b><div class="list">${others.map(o => html`<a class="list-item" style="text-decoration:none;color:inherit" href="#/resources/${o.slug}"><span><b class="small">${o.title}</b><br><span class="small muted">${o.minutes} min read</span></span></a>`)}</div></div>
      <div class="card card-tight"><b class="small">Ready to look?</b><p class="small muted">Browse roles that sponsor UAE visas.</p><a class="btn btn-sm btn-blue" href="#/visa-jobs">UAE visa jobs</a></div></aside>
  </div></div>`);
}

export async function privacy(app) {
  setHTML(app, html`<div class="wrap page"><article class="article">
    <h1>Privacy and how your data is used</h1>
    ${api.mode === 'demo' ? notice('warn', 'This site is running in demo mode. Your account, profile, saved jobs, applications and resume files are stored only in this browser on this device. Nobody else can see them, and they are lost if you clear your browser data. No employer receives your applications in demo mode.')
      : notice('info', 'Your account and data are stored in our database. Row-level security means only you can see your profile, resumes, saved jobs and AI results. Recruiters can see an application, and the resume attached to it, only after you apply.')}
    <h2>Jobs and companies</h2><p>Listings marked <span class="pill pill-demo">Demo</span> are sample data created for this prototype. They are not real vacancies and the companies are not real employers.</p>
    <h2>AI career tools</h2>
    ${aiLive() ? html`<p>When you run an AI tool, the details you enter and your resume text are sent to our AI provider to produce the result. They are not used to train models. We log only which tool you used and when, never your resume text or the AI's reply.</p>`
      : html`<p><b>AI is not live yet.</b> The career tools currently run a keyword analysis inside your browser: they compare the skills in your profile and resume with the job and certification data on this site. Nothing is sent to an AI service. Results are labelled "Keyword analysis".</p>`}
    <p>Each AI tool can be used up to ${CONFIG.AI_DAILY_LIMIT} times a day.</p>
    <h2>Resumes</h2><p>You can upload PDF, Word (.docx) or plain text files up to 2 MB. You can replace or delete your resume at any time from your profile, and clear your AI history from your dashboard.</p>
    <h2>Questions</h2><p>This is a prototype. Before real users sign up, the team will publish full privacy terms in line with the UAE Personal Data Protection Law.</p>
  </article></div>`);
}
