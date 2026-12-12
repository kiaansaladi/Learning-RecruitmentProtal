// Small view helpers. Every value interpolated into html`` is escaped unless wrapped in raw(),
// so user input, database rows and AI output can never inject markup.

class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
export const raw = s => new Raw(String(s));

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ESC[c]);

function part(v) {
  if (v == null || v === false) return '';
  if (v instanceof Raw) return v.s;
  if (Array.isArray(v)) return v.map(part).join('');
  return esc(v);
}

export function html(strings, ...values) {
  let out = strings[0];
  for (let i = 0; i < values.length; i++) out += part(values[i]) + strings[i + 1];
  return new Raw(out);
}

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function setHTML(el, content) { el.innerHTML = part(content); }

// Only allow http(s) links that we put in the data ourselves; anything else becomes '#'.
export function safeUrl(u) {
  try { const x = new URL(u, location.href); return (x.protocol === 'https:' || x.protocol === 'http:') ? x.href : '#'; }
  catch { return '#'; }
}

export function aed(n) { return 'AED ' + Number(n).toLocaleString('en-US'); }
export function salary(j) { return `${aed(j.salary_min)} - ${Number(j.salary_max).toLocaleString('en-US')} / month`; }

export function ago(iso) {
  const d = Math.max(0, Math.round((Date.now() - new Date(iso + (iso.length === 10 ? 'T00:00:00' : '')).getTime()) / 86400000));
  if (d === 0) return 'Today';
  if (d === 1) return 'Yesterday';
  if (d < 7) return `${d} days ago`;
  if (d < 14) return '1 week ago';
  if (d < 31) return `${Math.floor(d / 7)} weeks ago`;
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function fmtDate(iso) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function initials(name) {
  return String(name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
}

// Toasts: polite live region for success, assertive for errors.
export function toast(msg, kind = 'ok') {
  let box = document.getElementById('toasts');
  const el = document.createElement('div');
  el.className = 'toast toast-' + kind;
  el.setAttribute('role', kind === 'error' ? 'alert' : 'status');
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, kind === 'error' ? 6000 : 3500);
}

export const spinner = (label = 'Loading') => html`<div class="loading" role="status"><span class="spin" aria-hidden="true"></span><span>${label}...</span></div>`;

// Disable a button and show a spinner while an async action runs.
export async function busy(btn, fn, label) {
  if (!btn) return fn();
  const prev = btn.innerHTML; btn.disabled = true; btn.setAttribute('aria-busy', 'true');
  btn.innerHTML = `<span class="spin spin-sm" aria-hidden="true"></span> ${esc(label || 'Working')}...`;
  try { return await fn(); }
  finally { btn.disabled = false; btn.removeAttribute('aria-busy'); btn.innerHTML = prev; }
}

export function formData(form) {
  const o = {};
  for (const [k, v] of new FormData(form)) o[k] = typeof v === 'string' ? v.trim() : v;
  return o;
}

export function fieldError(form, name, msg) {
  const input = form.querySelector(`[name="${name}"]`);
  if (!input) return;
  const wrap = input.closest('.field') || input.parentElement;
  let e = wrap.querySelector('.field-err');
  if (!msg) { if (e) e.remove(); input.removeAttribute('aria-invalid'); return; }
  if (!e) { e = document.createElement('p'); e.className = 'field-err'; e.id = 'err-' + name + '-' + Math.random().toString(36).slice(2, 6); wrap.appendChild(e); }
  e.textContent = msg;
  input.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-describedby', e.id);
}

export function clearErrors(form) { form.querySelectorAll('.field-err').forEach(e => e.remove()); form.querySelectorAll('[aria-invalid]').forEach(i => i.removeAttribute('aria-invalid')); }

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
