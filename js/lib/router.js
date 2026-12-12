// Hash routing helpers shared by the shell and the views.
import { toast } from './dom.js';

export function parseHash() {
  const h = location.hash.replace(/^#\/?/, '');
  const i = h.indexOf('?');
  const path = i < 0 ? h : h.slice(0, i); const qs = i < 0 ? '' : h.slice(i + 1);
  return { path: decodeURIComponent(path || '').replace(/\/$/, ''), query: new URLSearchParams(qs) };
}
export function go(path) { location.hash = '#/' + String(path).replace(/^#?\/?/, ''); }
// Replace the query string without adding history entries or re-rendering.
export function setQuery(path, params) {
  const qs = params.toString();
  try { history.replaceState(null, '', '#/' + path + (qs ? '?' + qs : '')); } catch { /* sandboxed frame: keep filters in the page only */ }
}
export function loginFirst(next, msg) {
  if (msg) toast(msg);
  go('login?next=' + encodeURIComponent(next));
}
// Only allow redirects to our own hash routes after login.
export function safeNext(n) { return /^[\w\-/?=&%.]*$/.test(n || '') && !String(n).startsWith('//') ? n : 'account'; }
