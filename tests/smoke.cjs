// End-to-end smoke test for demo mode. Run: node tests/smoke.cjs
// Needs Playwright with Chromium installed. Serves the repo on a local port, then clicks through
// the main journeys and fails on any console error.
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]); const f = path.join(ROOT, u === '/' ? 'index.html' : u);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});

let failures = 0;
const ok = (cond, msg) => { console.log((cond ? '  ok   ' : '  FAIL ') + msg); if (!cond) failures++; };

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1360, height: 900 }, acceptDownloads: true });
  const p = await ctx.newPage();
  const errors = [];
  p.on('console', m => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text())) errors.push(m.text()); });
  p.on('pageerror', e => errors.push(e.message));
  const go = async h => { await p.goto(base + h); await p.waitForTimeout(300); await p.waitForFunction(() => !document.querySelector('#app .loading')); };
  const text = async () => p.locator('#app').innerText();

  console.log('Home and search');
  await go('');
  await p.waitForSelector('.hero');
  ok(await p.locator('.job').count() === 6, 'home shows 6 featured jobs');
  await p.fill('#heroSearch [name=q]', 'SOC');
  await p.click('#heroSearch button[type=submit]');
  await p.waitForTimeout(400);
  ok(/#\/jobs\?q=SOC/.test(p.url()), 'hero search goes to jobs with query');
  ok((await p.locator('#results .job').count()) >= 2, 'SOC search returns jobs');

  console.log('Filters');
  await go('#/jobs');
  const total = await p.locator('#results .job').count();
  ok(total === 9, 'first page shows 9 jobs (load more)');
  await p.click('#more'); await p.waitForTimeout(200);
  ok(await p.locator('#results .job').count() === 18, 'load more adds 9');
  await p.check('input[data-k="Category"][value="cyber"]'); await p.waitForTimeout(200);
  await p.check('#filters input[name=visa]'); await p.waitForTimeout(200);
  await p.check('input[data-k="Work mode"][value="Hybrid"]'); await p.waitForTimeout(200);
  const filtered = await p.locator('#results .job').count();
  ok(filtered > 0 && filtered < 9, `combined filters narrow results (${filtered})`);
  await p.fill('#filters [name=min]', '20000'); await p.locator('#filters [name=min]').dispatchEvent('change'); await p.waitForTimeout(200);
  ok(await p.locator('#results .job').count() <= filtered, 'salary filter applies on top');
  ok(await p.locator('#chips .chip').count() >= 4, 'active filter chips shown');
  await p.click('#clearAll'); await p.waitForTimeout(200);
  ok(await p.locator('#chips .chip').count() === 0, 'clear all removes filters');
  await go('#/jobs?cat=grc'); ok((await p.locator('#resultsH').innerText()).startsWith('6'), 'category link shows 6 GRC jobs');
  await go('#/visa-jobs'); const vt = await p.locator('#resultsH').innerText(); ok(/^26 /.test(vt), 'visa page shows only sponsored jobs: ' + vt);

  console.log('Job details, companies, certifications, resources');
  await go('#/job/j103');
  const jt = await text();
  ok(/Penetration Tester/.test(jt) && /Responsibilities/.test(jt) && /Visa sponsorship/.test(jt), 'job page has full details');
  ok(await p.locator('text=Check My AI Match %').count() === 1, 'match button present');
  await p.click('#applyBtn'); await p.waitForTimeout(400);
  ok(/#\/login\?next=apply/.test(p.url()), 'apply while logged out redirects to login');
  await go('#/companies'); await p.fill('#coForm [name=q]', 'dune'); await p.waitForTimeout(200);
  ok(await p.locator('#coGrid .job').count() === 1, 'company search works');
  await p.click('#coGrid .job-title a'); await p.waitForTimeout(300);
  ok(/DunePay/.test(await text()) && await p.locator('.job').count() >= 2, 'company profile lists its jobs');
  await go('#/certifications'); ok(await p.locator('#cOut article').count() === 12, '12 certifications listed');
  await p.selectOption('#cForm [name=domain]', 'governance'); await p.waitForTimeout(200);
  ok(await p.locator('#cOut article').count() === 3, 'domain filter works');
  ok(await p.locator('#cOut a[target=_blank][href^="https://www.isaca.org"]').count() === 2, 'official links present');
  await go('#/resources'); ok(await p.locator('.tool-card').count() === 6, '6 resources');
  await go('#/resources/avoid-job-scams'); ok(/Warning signs/.test(await text()) && await p.locator('.links a').count() >= 2, 'article with official links');

  console.log('Register, profile, save, apply');
  await go('#/register');
  await p.fill('#name', 'Test Seeker'); await p.fill('#email', 'seeker@example.com'); await p.fill('#password', 'short'); await p.fill('#confirm', 'short');
  await p.click('#f button[type=submit]'); await p.waitForTimeout(200);
  ok(await p.locator('.field-err').count() >= 2, 'validation errors shown');
  await p.fill('#password', 'secret123'); await p.fill('#confirm', 'secret123'); await p.check('[name=terms]');
  await p.click('#f button[type=submit]'); await p.waitForURL(/account\/profile/, { timeout: 8000 });
  ok(true, 'registered and sent to profile');
  await p.fill('#phone', '+971 50 123 4567'); await p.fill('#location', 'Dubai'); await p.fill('#target_role', 'SOC Analyst');
  await p.fill('#experience_years', '2'); await p.fill('#skills', 'SIEM, Splunk, Linux, Networking, Python, Incident Response');
  await p.click('#pf button[type=submit]'); await p.waitForTimeout(400);
  const pdf = Buffer.from('%PDF-1.4\n% test resume\n');
  await p.setInputFiles('#cv', { name: 'resume.pdf', mimeType: 'application/pdf', buffer: pdf });
  await p.click('#cvForm button[type=submit]'); await p.waitForTimeout(600);
  ok(/resume\.pdf/.test(await text()), 'resume uploaded');
  await p.setInputFiles('#cv', { name: 'evil.pdf', mimeType: 'application/pdf', buffer: Buffer.from('<script>alert(1)</script>') });
  await p.click('#cvForm button[type=submit]'); await p.waitForTimeout(300);
  ok(await p.locator('#cvForm .field-err').count() === 1, 'fake PDF rejected by content check');

  await go('#/job/j101');
  await p.click('button[data-save="j101"]'); await p.waitForTimeout(300);
  ok(await p.getAttribute('button[data-save="j101"]', 'aria-pressed') === 'true', 'job saved');
  await go('#/account/saved'); ok(await p.locator('[data-job="j101"]').count() === 1, 'saved job listed');
  await p.click('[data-job="j101"] a.btn-blue'); await p.waitForTimeout(400);
  ok(/#\/apply\/j101/.test(p.url()), 'apply from saved jobs');
  await p.selectOption('#visa_status', { index: 3 });
  await p.click('#af button[type=submit]'); await p.waitForTimeout(300);
  ok(await p.locator('#af .field-err').count() === 1, 'consent required');
  await p.check('[name=consent]'); await p.click('#af button[type=submit]'); await p.waitForTimeout(800);
  ok(/Application submitted/.test(await text()), 'application submitted');
  await go('#/jobs'); await go('#/apply/j101'); const dupT = await text(); ok(/already applied/.test(dupT), 'duplicate application blocked'); if (!/already applied/.test(dupT)) console.log(p.url(), dupT.slice(0, 300));

  console.log('Dashboard and recruiter status');
  await go('#/account'); await p.waitForTimeout(400);
  const dt = await text();
  ok(/Applications/.test(dt) && /Pending: 1/i.test(dt.replace(/\n/g, ' ')), 'dashboard shows pending application');
  ok(/Recommended jobs/.test(dt) && /Recommended certifications/.test(dt), 'recommendations shown');
  await go('#/recruiter'); await p.click('#rb'); await p.waitForTimeout(500);
  await p.selectOption('select[data-app]', 'interview'); await p.waitForTimeout(400);
  await go('#/account/applications'); ok(/Interview/i.test(await text()), 'seeker sees status changed to Interview');

  console.log('AI tools (keyword mode)');
  await go('#/tools/match?job=j101'); await p.waitForSelector('#out .ring', { timeout: 5000 });
  const mt = await text();
  ok(/Keyword analysis/.test(mt) && /Matching skills/.test(mt) && /Missing skills/.test(mt), 'match result with labels');
  await go('#/tools/gap'); await p.fill('#role', 'Cloud Security Engineer'); await p.click('#gf button[type=submit]'); await p.waitForSelector('#out .roadmap', { timeout: 5000 });
  ok(/learning roadmap/i.test(await text()), 'gap analysis roadmap');
  await go('#/tools/certs'); await p.waitForSelector('#out article', { timeout: 5000 });
  ok(await p.locator('#out article').count() >= 2, 'cert recommendations');
  await go('#/tools/resume'); await p.fill('#experience', 'SOC Analyst, Acme, 2023 - Present\n- Triaged 40 alerts a day');
  await p.click('#rf button[type=submit]'); await p.waitForSelector('#resume-preview');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#pdfBtn')]);
  const file = await dl.path(); const head = fs.readFileSync(file).slice(0, 5).toString();
  ok(head === '%PDF-', 'resume PDF downloads');
  ok(await p.locator('#aiBtn[disabled]').count() === 1, 'AI improve button disabled while AI is not live');
  await go('#/account/ai'); ok(await p.locator('.list-item').count() >= 3, 'AI results saved to dashboard');

  console.log('Logout, login, reset');
  await p.click('#logoutBtn'); await p.waitForTimeout(300);
  await go('#/login'); await p.fill('#email', 'seeker@example.com'); await p.fill('#password', 'wrongpass1'); await p.click('#f button[type=submit]'); await p.waitForTimeout(1500);
  ok(/incorrect/.test(await p.locator('#err').innerText()), 'wrong password rejected');
  await go('#/forgot'); await p.fill('#email', 'seeker@example.com'); await p.click('#f button[type=submit]'); await p.waitForTimeout(800);
  const code = (await text()).match(/Your code: (\d{6})/)?.[1];
  ok(!!code, 'demo reset code shown');
  await p.click('text=Enter the code'); await p.waitForTimeout(300);
  await p.fill('#code', code); await p.fill('#password', 'newpass123'); await p.fill('#confirm', 'newpass123'); await p.click('#f button[type=submit]'); await p.waitForTimeout(1500);
  ok(/#\/account/.test(p.url()), 'password reset logs in');

  console.log('Mobile');
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
  for (const h of ['', '#/jobs', '#/job/j101', '#/certifications', '#/tools', '#/resources/uae-work-visa-basics']) {
    await m.goto(base + h); await m.waitForTimeout(500);
    const over = await m.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(over <= 0, `no horizontal overflow at 390px on ${h || 'home'} (${over})`);
  }
  await m.click('#menuBtn'); ok(await m.locator('#nav.open').count() === 1, 'mobile menu opens');

  ok(errors.length === 0, 'no console errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close(); server.close();
  console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
