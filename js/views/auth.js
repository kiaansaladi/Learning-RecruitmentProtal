import { html, setHTML, toast, busy, formData, fieldError, clearErrors, EMAIL_RE } from '../lib/dom.js';
import { notice } from '../lib/ui.js';
import { api, refreshUserData, user } from '../services/store.js';
import { go, safeNext } from '../lib/router.js';

const pwRule = 'At least 8 characters, with at least one letter and one number.';
const pwOk = p => p.length >= 8 && /[a-z]/i.test(p) && /\d/.test(p);
const modeNote = () => api.mode === 'demo' ? html`<div style="margin-bottom:16px">${notice('warn', 'Demo mode: your account is stored only in this browser. Use a password you do not use anywhere else.')}</div>` : '';

function shell(app, title, sub, body) {
  setHTML(app, html`<div class="wrap page"><div class="auth-card"><div class="card"><h1 style="font-size:1.8rem">${title}</h1><p class="muted">${sub}</p>${modeNote()}${body}</div></div></div>`);
}

export async function login(app, { query }) {
  const next = safeNext(query.get('next') || 'account');
  if (user()) { go(next); return; }
  shell(app, 'Log in', 'Welcome back. Log in to apply, save jobs and see your dashboard.', html`
    <form id="f" novalidate>
      <div class="form-err" id="err" role="alert" hidden></div>
      <div class="field"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required></div>
      <div class="field"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required></div>
      <div class="row between" style="margin-bottom:16px"><a class="small" href="#/forgot">Forgot your password?</a></div>
      <button class="btn btn-blue btn-block" type="submit">Log in</button>
      <p class="small center" style="margin-top:16px">New here? <a href="#/register?next=${encodeURIComponent(next)}">Create an account</a></p>
    </form>`);
  const f = document.getElementById('f');
  f.addEventListener('submit', async e => {
    e.preventDefault(); clearErrors(f); const err = document.getElementById('err'); err.hidden = true;
    const d = formData(f); let bad = false;
    if (!EMAIL_RE.test(d.email)) { fieldError(f, 'email', 'Enter a valid email address.'); bad = true; }
    if (!d.password) { fieldError(f, 'password', 'Enter your password.'); bad = true; }
    if (bad) return;
    await busy(f.querySelector('button[type=submit]'), async () => {
      try { await api.signIn(d); await refreshUserData(); toast('You are logged in.'); go(next); }
      catch (x) { err.textContent = x.message; err.hidden = false; }
    }, 'Logging in');
  });
}

export async function register(app, { query }) {
  const next = safeNext(query.get('next') || 'account');
  if (user()) { go(next); return; }
  shell(app, 'Create your account', 'Free for job seekers. Save jobs, apply with one resume and track every application.', html`
    <form id="f" novalidate>
      <div class="form-err" id="err" role="alert" hidden></div>
      <div class="field"><label for="name">Full name</label><input id="name" name="name" type="text" autocomplete="name" required maxlength="120"></div>
      <div class="field"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required maxlength="200"></div>
      <div class="field"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="new-password" required><p class="hint">${pwRule}</p></div>
      <div class="field"><label for="confirm">Confirm password</label><input id="confirm" name="confirm" type="password" autocomplete="new-password" required></div>
      <label class="check field"><input type="checkbox" name="terms" required> <span class="small">I agree that my details are stored to run my account, as described in <a href="#/privacy" target="_blank">Privacy and data</a>.</span></label>
      <button class="btn btn-blue btn-block" type="submit">Create account</button>
      <p class="small center" style="margin-top:16px">Already have an account? <a href="#/login?next=${encodeURIComponent(next)}">Log in</a></p>
    </form>`);
  const f = document.getElementById('f');
  f.addEventListener('submit', async e => {
    e.preventDefault(); clearErrors(f); const err = document.getElementById('err'); err.hidden = true;
    const d = formData(f); let bad = false;
    if (d.name.length < 2) { fieldError(f, 'name', 'Enter your full name.'); bad = true; }
    if (!EMAIL_RE.test(d.email)) { fieldError(f, 'email', 'Enter a valid email address.'); bad = true; }
    if (!pwOk(d.password)) { fieldError(f, 'password', pwRule); bad = true; }
    if (d.password !== d.confirm) { fieldError(f, 'confirm', 'The passwords do not match.'); bad = true; }
    if (!f.terms.checked) { fieldError(f, 'terms', 'Please agree to continue.'); bad = true; }
    if (bad) { f.querySelector('[aria-invalid]')?.focus(); return; }
    await busy(f.querySelector('button[type=submit]'), async () => {
      try {
        const r = await api.signUp({ name: d.name, email: d.email, password: d.password });
        if (r.needsConfirm) {
          setHTML(f, html`${notice('ok', 'Check your email.', `We sent a confirmation link to ${d.email}. Open it to activate your account, then log in.`)}<a class="btn btn-block" style="margin-top:14px" href="#/login">Go to log in</a>`);
          return;
        }
        await refreshUserData(); toast('Your account is ready. Welcome!'); go(next === 'account' ? 'account/profile' : next);
      } catch (x) { err.textContent = x.message; err.hidden = false; }
    }, 'Creating account');
  });
}

export async function forgot(app) {
  shell(app, 'Reset your password', 'Enter the email you registered with.', html`
    <form id="f" novalidate>
      <div class="form-err" id="err" role="alert" hidden></div>
      <div class="field"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required></div>
      <button class="btn btn-blue btn-block" type="submit">Send reset instructions</button>
      <p class="small center" style="margin-top:16px"><a href="#/login">Back to log in</a></p>
    </form>`);
  const f = document.getElementById('f');
  f.addEventListener('submit', async e => {
    e.preventDefault(); clearErrors(f); const d = formData(f);
    if (!EMAIL_RE.test(d.email)) { fieldError(f, 'email', 'Enter a valid email address.'); return; }
    await busy(f.querySelector('button[type=submit]'), async () => {
      try {
        const r = await api.requestPasswordReset(d.email);
        if (api.mode === 'demo') {
          setHTML(f, r.demoCode
            ? html`${notice('warn', 'Demo mode cannot send email, so your reset code is shown here instead. On the live site it is emailed to you.', `Your code: ${r.demoCode} (valid for 15 minutes)`)}<a class="btn btn-blue btn-block" style="margin-top:14px" href="#/reset?email=${encodeURIComponent(d.email)}">Enter the code</a>`
            : html`${notice('info', 'If an account exists for that email, a reset code has been created. In demo mode, accounts only exist in the browser where they were created.')}`);
        } else {
          setHTML(f, html`${notice('ok', 'Check your email.', 'If an account exists for that address, we have sent a link to reset your password.')}`);
        }
      } catch (x) { const err = document.getElementById('err'); err.textContent = x.message; err.hidden = false; }
    }, 'Sending');
  });
}

export async function reset(app, { query }) {
  const demo = api.mode === 'demo';
  if (!demo && !api.recovery && !user()) { shell(app, 'Reset link expired', 'Open the link from your email again, or request a new one.', html`<a class="btn btn-blue btn-block" href="#/forgot">Request a new link</a>`); return; }
  shell(app, 'Choose a new password', demo ? 'Enter the code you were shown and a new password.' : 'Enter a new password for your account.', html`
    <form id="f" novalidate>
      <div class="form-err" id="err" role="alert" hidden></div>
      ${demo ? html`<div class="field"><label for="email">Email</label><input id="email" name="email" type="email" value="${query.get('email') || ''}" required></div>
        <div class="field"><label for="code">Reset code</label><input id="code" name="code" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" required></div>` : ''}
      <div class="field"><label for="password">New password</label><input id="password" name="password" type="password" autocomplete="new-password" required><p class="hint">${pwRule}</p></div>
      <div class="field"><label for="confirm">Confirm new password</label><input id="confirm" name="confirm" type="password" autocomplete="new-password" required></div>
      <button class="btn btn-blue btn-block" type="submit">Save new password</button>
    </form>`);
  const f = document.getElementById('f');
  f.addEventListener('submit', async e => {
    e.preventDefault(); clearErrors(f); const d = formData(f); let bad = false;
    if (demo && !EMAIL_RE.test(d.email)) { fieldError(f, 'email', 'Enter a valid email address.'); bad = true; }
    if (demo && !/^\d{6}$/.test(d.code)) { fieldError(f, 'code', 'Enter the 6-digit code.'); bad = true; }
    if (!pwOk(d.password)) { fieldError(f, 'password', pwRule); bad = true; }
    if (d.password !== d.confirm) { fieldError(f, 'confirm', 'The passwords do not match.'); bad = true; }
    if (bad) return;
    await busy(f.querySelector('button[type=submit]'), async () => {
      try {
        if (demo) await api.resetPasswordWithCode(d); else await api.updatePassword(d.password);
        await refreshUserData(); toast('Your password has been changed.'); go('account');
      } catch (x) { const err = document.getElementById('err'); err.textContent = x.message; err.hidden = false; }
    }, 'Saving');
  });
}
