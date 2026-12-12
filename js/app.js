// App shell: starts the data store, draws the header, and routes hash URLs to views.
import { html, setHTML, toast } from './lib/dom.js';
import { icon } from './lib/ui.js';
import { initStore, api, user, toggleSave, job } from './services/store.js';
import { parseHash, go, loginFirst } from './lib/router.js';
import { aiLive } from './services/ai.js';
import * as Home from './views/home.js';
import * as Jobs from './views/jobs.js';
import * as Companies from './views/companies.js';
import * as Certs from './views/certs.js';
import * as Resources from './views/resources.js';
import * as Auth from './views/auth.js';
import * as Account from './views/account.js';
import * as Tools from './views/tools.js';

const app = document.getElementById('app');

// path pattern -> [view, nav key, needs login]
const ROUTES = [
  [/^$/, Home.render, 'home'],
  [/^jobs$/, Jobs.list, 'jobs'],
  [/^visa-jobs$/, Jobs.visaList, 'visa-jobs'],
  [/^job\/([\w-]+)$/, Jobs.detail, 'jobs'],
  [/^apply\/([\w-]+)$/, Account.apply, 'jobs', true],
  [/^companies$/, Companies.list, 'companies'],
  [/^company\/([\w-]+)$/, Companies.profile, 'companies'],
  [/^certifications$/, Certs.list, 'certifications'],
  [/^tools$/, Tools.hub, 'tools'],
  [/^tools\/resume$/, Tools.resume, 'tools'],
  [/^tools\/match$/, Tools.match, 'tools'],
  [/^tools\/gap$/, Tools.gap, 'tools'],
  [/^tools\/certs$/, Tools.certs, 'tools'],
  [/^resources$/, Resources.list, 'resources'],
  [/^resources\/([\w-]+)$/, Resources.article, 'resources'],
  [/^privacy$/, Resources.privacy, ''],
  [/^login$/, Auth.login, 'login'],
  [/^register$/, Auth.register, 'login'],
  [/^forgot$/, Auth.forgot, 'login'],
  [/^reset$/, Auth.reset, 'login'],
  [/^account$/, Account.dashboard, 'account', true],
  [/^account\/(profile|saved|applications|ai)$/, Account.section, 'account', true],
  [/^recruiter$/, Account.recruiter, 'account', true]
];


let cleanup = null;
async function route() {
  const { path, query } = parseHash();
  // Old in-page anchors (for example #main from the skip link) are not routes.
  if (location.hash && !location.hash.startsWith('#/')) return;
  closeMenu();
  if (typeof cleanup === 'function') { try { cleanup(); } catch {} }
  cleanup = null;
  let match = null, params = [];
  for (const r of ROUTES) { const m = path.match(r[0]); if (m) { match = r; params = m.slice(1); break; } }
  if (!match) { setHTML(app, html`<div class="wrap page"><div class="card empty"><b>Page not found</b><p>The link may be broken or the page has moved.</p><a class="btn" href="#/">Go home</a></div></div>`); return; }
  const [, view, nav, needsLogin] = match;
  document.querySelectorAll('[data-nav]').forEach(a => { if (a.dataset.nav === nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (needsLogin && !user()) { loginFirst(path + (query.toString() ? '?' + query : ''), 'Please log in or create an account to continue.'); return; }
  try {
    cleanup = await view(app, { params, query, path });
  } catch (e) {
    console.error(e);
    setHTML(app, html`<div class="wrap page"><div class="card empty"><b>Something went wrong</b><p>${e.message || 'Please try again.'}</p><a class="btn" href="#/">Go home</a></div></div>`);
  }
  if (!sessionStorage.getItem('tq.noscroll')) window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  sessionStorage.removeItem('tq.noscroll');
}

function drawAuth() {
  const u = user(); const el = document.getElementById('navAuth');
  setHTML(el, u
    ? html`<a href="#/account" data-nav="account" class="btn btn-sm btn-ghost">${icon('user')} My Account</a><button class="btn btn-sm btn-ghost" type="button" id="logoutBtn">${icon('logout')}<span class="hide-sm">Log out</span></button>`
    : html`<a href="#/login" data-nav="login" class="btn btn-sm btn-ghost">Login / Register</a><a href="#/account" class="btn btn-sm hide-sm">My Account</a>`);
  const lo = document.getElementById('logoutBtn');
  if (lo) lo.onclick = async () => { await api.signOut(); toast('You are logged out.'); go(''); };
}

function drawModeNotes() {
  const bar = document.getElementById('demoBar');
  const parts = [];
  if (api.mode === 'demo') parts.push(html`<span class="pill">Demo mode</span><span><strong>Your account and applications stay in this browser.</strong><span class="hide-sm"> Jobs are sample data.</span></span>`);
  if (!aiLive()) parts.push(html`<span class="pill">AI not live yet</span><span class="hide-sm">Tools use keyword analysis for now.</span>`);
  if (parts.length) { setHTML(bar, html`<div class="wrap">${parts}<a href="#/privacy" style="color:#fff;margin-left:auto">What this means</a></div>`); bar.hidden = false; }
  document.getElementById('footMode').textContent = api.mode === 'demo' ? 'Running in demo mode: data stays in this browser.' : 'Connected to the live database.';
}

function closeMenu() { document.getElementById('nav').classList.remove('open'); document.getElementById('menuBtn').setAttribute('aria-expanded', 'false'); }

// Save buttons appear on many pages, so they share one handler.
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-save]');
  if (!b) return;
  e.preventDefault();
  const id = b.dataset.save;
  if (!user()) { loginFirst('job/' + id, 'Log in to save jobs to your account.'); return; }
  b.disabled = true;
  try {
    const saved = await toggleSave(id);
    document.querySelectorAll(`[data-save="${CSS.escape(id)}"]`).forEach(x => {
      x.setAttribute('aria-pressed', String(saved));
      if (x.classList.contains('save-btn')) x.setAttribute('aria-label', (saved ? 'Remove from saved jobs: ' : 'Save job: ') + (job(id)?.title || ''));
      else x.lastChild.textContent = saved ? ' Saved' : ' Save job';
    });
    toast(saved ? 'Job saved to your account.' : 'Job removed from saved jobs.');
    window.dispatchEvent(new CustomEvent('saved-changed', { detail: { id, saved } }));
  } catch (err) { toast(err.message, 'error'); }
  finally { b.disabled = false; }
});

document.getElementById('menuBtn').addEventListener('click', e => {
  const nav = document.getElementById('nav'); const open = !nav.classList.contains('open');
  nav.classList.toggle('open', open); e.currentTarget.setAttribute('aria-expanded', String(open));
});
document.getElementById('year').textContent = new Date().getFullYear();

(async function start() {
  try { await initStore(); }
  catch (e) { setHTML(app, html`<div class="wrap page"><div class="card empty"><b>Could not load the site</b><p>${e.message}</p><a class="btn" href="">Try again</a></div></div>`); return; }
  drawAuth(); drawModeNotes();
  window.addEventListener('auth-changed', () => { drawAuth(); });
  window.addEventListener('hashchange', route);
  route();
})();

