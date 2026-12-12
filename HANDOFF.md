# TalentBridge: handoff notes

This document is for whoever picks up this project next, person or Claude. It covers what TalentBridge is, what has been built, how the code is laid out, the decisions made along the way and why, and what is still open.

Last updated: 12 December 2026. Latest code commit before this file: `8b4d898`.

---

## 1. What this project is

**TalentBridge** is a prototype recruitment portal for **cybersecurity and tech jobs in the Gulf only**: UAE, Saudi Arabia, Qatar, Kuwait, Bahrain and Oman. A small team runs it.

There are two sides:

- **Job seekers** browse and filter jobs, open a page for each job, save jobs, apply with a CV, track application status, set job alerts, and use four AI career tools (20 uses a day each).
- **The team** uses a dashboard to post and close jobs, review applicants, manage companies, do daily check-ins, run a task board, produce a weekly report, and manage team roles with safety rules.

It is a **prototype**:
- All jobs and companies are made-up sample data.
- Accounts and data live in the browser's `localStorage`. There is no backend.

**Owner:** Kiaan.
**Repository:** `kiaansaladi/learning-recruitmentprotal`, branch `main`. The name keeps the original spelling "protal". All work so far was committed straight to `main`, with no pull requests.

**Live preview:** published as a private Claude artifact titled "Gulf cyber and tech jobs" on Kiaan's personal Claude account. It does not move to another account. To preview from a new account, publish the repo's files again as a new artifact (see section 6).

---

## 2. Tech stack

| Part | What is used |
|---|---|
| App | One static `index.html` (about 185 KB) with inline CSS and vanilla JavaScript. No framework, no build step, no npm. |
| Routing | Hash routes (`#jobs`, `#job-12`, `#profile` and so on). |
| Data | `localStorage` only (keys listed in section 4). |
| AI tools | `window.claude.use('sample')`. This is the Claude artifact runtime's "ask Claude" capability, so it only works inside a published Claude artifact. |
| 3D / motion | Three.js r170, vendored as an ES module in `vendor/three.module.min.js` (MIT licence included). |
| Map data | Land dots sampled from Natural Earth 1:50m (public domain), through world-atlas (ISC), baked into `js/land.js`. |
| Fonts | Google Fonts: Inter Tight (text), IBM Plex Mono (uppercase labels). Inter and Plus Jakarta Sans are still loaded from older themes. |

**Not used, on purpose:**
- **Supabase.** Kiaan said no Supabase for now.
- **Vercel.** Nothing was ever deployed there.

There are **no environment variables and no secrets** anywhere in the project.

---

## 3. Folder layout

```
index.html               The whole app: markup, CSS layers, JS (data, routing, views, AI tools, team dashboard)
README.md                Short project overview and plan
HANDOFF.md               This file
js/globe.js              Three.js hero globe (Gulf cities, arcs, pulses) + 2D canvas fallback
js/land.js               Base64 Int16 lat/lon pairs for ~25,800 land dots (Arabia and around)
js/motion.js             Small shared engine for the motion graphics (WebGL or 2D canvas fallback)
js/scenes.js             Three motion graphics: matching network, journey ring, jobs radar
vendor/three.module.min.js   Three.js r170
vendor/three.LICENSE     Three.js MIT licence
```

---

## 4. How the app works inside `index.html`

### Views (each is a `<section>` that is shown or hidden)

| Section | Routes | What it does |
|---|---|---|
| `vHome` | `#home` (default) | Hero with search, 3D globe, AI feature block, blue "AI career tools" card, dark "How it works" card, latest jobs, browse by role |
| `vJobs` | `#jobs` | Job list with filters: field, role, location, experience, salary, work type |
| `vJob` | `#job-<id>` | Full job page: certifications, visa notes, apply, save, match score |
| `vAuth` | `#signup`, `#login` | Seeker sign-up and login (role and market) |
| `vMe` | `#applications`, `#saved`, `#alerts`, `#profile` | Seeker account. Sends you to sign up if you're logged out, then returns you to the page you wanted. |
| `vTools` | `#tools`, `#tool-match`, `#tool-gap`, `#tool-certs`, `#tool-resume` | The four AI tools |
| `vTeam` | `#team-login`, `#team`, `#team-jobs`, `#team-applicants`, `#team-companies`, `#team-tasks`, `#team-checkins`, `#team-reports`, `#team-members` | Team dashboard |
| `vGuides` | `#guides`, `#guide-certs`, `#guide-visas`, `#guide-resources` | Career guides: certifications by track, Gulf work visas, free learning resources |

`route()` reads `location.hash` and shows the matching section. It also starts the scroll reveal and lazy-loads the globe (`loadGlobe`) and the motion graphics (`loadMotion`).

### localStorage keys

| Key | Holds |
|---|---|
| `tb.gulf.users` | Seeker accounts |
| `tb.gulf.session` | Signed-in seeker |
| `tb.gulf.data` | Per-user data: saved jobs, applications, alerts, profile (including CV text), AI usage count for the day |
| `tb.gulf.team` | Team state: members, jobs posted, companies, tasks, check-ins, audit log |
| `tb.gulf.teamsession` | Signed-in team member |

`sessionStorage` `tb.annc` remembers that the announcement bar was dismissed.

### Demo team accounts

Four demo team members use `@talentbridge.example` emails: Sara, Omar, Priya and Leo. All share the demo password `team12345`. Roles are **Admin**, **Recruiter** and **Viewer**. This is prototype-only. A real version needs real authentication.

Safety rules built into the team dashboard:
- Nobody can change their own role.
- The last Admin can't be removed or demoted.
- Destructive actions ask for confirmation.
- Changes are written to an audit log.

### AI tools

The four tools are Job Match Score, Skill Gap Analysis, Certification Recommendations and AI Resume Builder.

- **Who and how much:** they need a signed-in seeker and allow 20 uses a day per user. The limit is counted in `tb.gulf.data` and resets at midnight local time.
- **How they call Claude:** through `window.claude.use('sample')`.
  - Outside a Claude artifact (for example when you open the file locally), the tools show a friendly "not available here" state.
- **Rules given to Claude:** they use the CV saved in the profile, never invent facts, and mark numbers for the user to fill in.

### CSS structure

The CSS is written in **layers**, and later layers override earlier ones, often with `!important`. Layers built up as the look was redesigned. The current look comes from these layers, which sit near the end of the `<style>` block:

1. "auxia" layer: base look.
2. "auxia motion" layer: masked line reveals, blur-in hero, self-drawing flow line.
3. "impeccable polish" layer.
4. Globe CSS.
5. Motion graphics CSS (`.mx`, `.mx-lab`).

Older theme layers (mint, Coastal Classic and others) are still in the file but overridden. A good clean-up task is to fold the active layers together and delete the dead ones (see section 8).

**Current design tokens** (CSS variables):
- Colours: `--paper #f0efe3` (warm paper background), `--ink #232323`, `--blue #0b4fff` (electric blue accent), `--blueD #0a3fd0`, `--blueSoft #e4e9ff`, `--dark #222220`, `--card #fbfaf5`, `--hair #dcd9cc`.
- Easing: `--ease cubic-bezier(.22,1,.36,1)`.
- Labels: IBM Plex Mono, uppercase (`.mono-l`).

**Motion helpers in JS:**
- `.rv` scroll reveal, switched on by `html.rv-on`.
- `splitLines()` for masked word and line heading reveals.
- An IntersectionObserver for reveals, plus a "reveal everything at page bottom" safety net.
- The "How it works" process line fills as you scroll.

### Three.js pieces

- **Hero globe** (`js/globe.js`, `mount(el, counts)`):
  - Dotted Arabia and its surroundings.
  - Nine Gulf cities with breathing markers: Dubai, Abu Dhabi, Riyadh, Doha, Kuwait City, Manama, Muscat, Jeddah and Dammam.
  - Eight arcs between cities with travelling pulses.
  - Labels for Dubai, Riyadh and Doha, showing live role counts from the job data.
- **Motion engine** (`js/motion.js`, `mountScene(el, build, opts)`):
  - Builds the scene and camera and handles resizing.
  - Pauses off screen and in background tabs, and shows a still frame for reduced motion.
  - Places HTML labels over the 3D scene.
  - Has a **2D canvas fallback** that draws the same Three.js scene (points, lines, line segments, small round meshes) when WebGL is unavailable.
- **Scenes** (`js/scenes.js`):
  - `mountNetwork`: in the blue AI tools card. A web of skills where a pulse finds a path from "Your CV" to "Role · 92% match", then picks a new route.
  - `mountJourney`: in the dark How it works card. A tilted ring with Find, Shortlist, Apply and Track. A comet lights each step as it passes.
  - `mountRadar`: next to the "Latest jobs" heading. A sweep lights up dots for new roles, with a "Scanning N roles" caption.
- **Loading:**
  - Everything is loaded with dynamic `import()` only when its container is near the screen.
  - ES modules don't load from `file://`. Opened that way, the globe and scenes hide themselves and the rest of the page still works.

---

## 5. Key decisions and why

1. **One static HTML file, no backend.** The goal was a prototype that can be viewed instantly as a Claude artifact, with no hosting or database. `localStorage` stands in for a database.
2. **No Supabase.** This was Kiaan's explicit choice. If a backend is added later, the `localStorage` keys in section 4 map neatly onto tables: users, applications, saved_jobs, alerts, jobs, companies, tasks, checkins, audit_log.
3. **Gulf only, cyber and tech only.** This is the product focus. Salaries are shown in local currency per month (for example AED). Job pages include certification and visa notes because those matter most to Gulf hiring.
4. **AI tools capped at 20 uses a day each.** This keeps costs predictable. The prompts are written to never invent CV facts.
5. **Design history.** Kiaan tried many looks. The current one is the one they approved.
   - Earlier session: the first designs were rejected (one was called "terrible"). That led to a light theme with stronger contrast, then a frosted sidebar layout.
   - "Fresh mint" theme, inspired by a job-search DESIGN.md. Replaced.
   - "Coastal Classic" (white, sand, navy, sky blue), from Kiaan's own palette. Replaced.
   - Top bar with dropdown menus instead of a sidebar. **Kept.**
   - charles-design-laws skill (one standout per view, simpler cards).
   - Copy Any Design sample of primero.com. Kiaan said it was "different from what I expected" and never said what they wanted instead. Not used.
   - unslop plugin (removed generic "AI-looking" glows and copy).
   - **Auxia-inspired restyle.** Kiaan shared auxia.io as inspiration and asked for a near-clone look with a few visual differences. I studied it in the Claude app's built-in browser, because the site blocks automated fetching. Kiaan said **"this is good"**. This is the current direction. It was rebuilt by hand, with no copied assets or text.
   - impeccable skill: polish pass (authored icons, focus states, 44px tap targets, contrast).
   - Three.js hero globe, then three more motion graphics.
6. **Every 3D piece has a 2D fallback.** The Claude artifact viewer ran with WebGL off when I checked it, so without a fallback the globe and scenes would show nothing there.
7. **Three.js is vendored, not loaded from a CDN.** Artifacts and some networks block CDNs, and vendoring keeps the preview reliable.
8. **Kiaan picks the repository.** Kiaan asked to select repos themselves. Don't attach or switch repos for them without asking.

---

## 6. How to run and preview

### Locally

There's no install step. Because the 3D parts are ES modules, serve the folder over HTTP instead of double-clicking the file:

```bash
cd learning-recruitmentprotal
python3 -m http.server 8765
# open http://localhost:8765/
```

What doesn't work locally:
- Opening `index.html` directly from disk also works, but without the globe and motion graphics.
- The AI tools only answer inside a Claude artifact. Locally they show a "not available here" state.

### As a Claude artifact (how Kiaan has been previewing)

Publish all of these files, keeping the folder paths:
- `index.html`
- `js/globe.js`, `js/land.js`, `js/motion.js`, `js/scenes.js`
- `vendor/three.module.min.js`, `vendor/three.LICENSE`

The artifact needs the **"sample" (ask Claude)** capability for the AI tools. The relative imports (`./js/...`, `../vendor/...`) work inside artifacts.

### Testing done so far

There's no test suite in the repo. During development I used throwaway headless Chrome scripts. They were never committed and won't carry over. The checks were:
- Clicking through the seeker flows (sign up, save, apply, status, profile, alerts) and the team dashboard.
- Mobile horizontal overflow at 390px.
- Screenshots of the globe and scenes with WebGL on and off.

A good next step is to add a small Playwright suite (see section 8).

---

## 7. Deployment and database status

| Item | Status |
|---|---|
| GitHub | `kiaansaladi/learning-recruitmentprotal`, branch `main`, 21 commits, all pushed |
| Claude artifact | Private artifact on Kiaan's personal account. Needs republishing from the new account. |
| Vercel | Not set up |
| Supabase / any database | Not set up (by choice) |
| Environment variables / secrets | None |
| Domain | None |

---

## 8. Open items and suggested next steps

**Open questions for Kiaan (never answered):**
- What did they expect from the primero.com design copy, and is anything from that site still wanted?
- They once said "try with this also" alongside the impeccable request, but nothing was attached. What was it?

**Suggested next steps, roughly in order:**

1. **Clean up the CSS.** Merge the active layers (auxia, auxia motion, impeccable, globe, motion) into one clean stylesheet, delete the dead theme layers, and drop unused font families (Inter, Plus Jakarta Sans). This will make the file much smaller and easier to change.
2. **Split `index.html`.** Move CSS to `css/app.css`, and move JS into modules (`js/data.js`, `js/router.js`, `js/views/*.js`, `js/ai.js`, `js/team.js`). Keep it build-free if possible.
3. **Add tests.** A small Playwright suite covering:
   - home loads with no console errors
   - job filters
   - sign up → save → apply → status shows
   - team login → change applicant status → seeker sees it
   - AI quota counting
   - no horizontal overflow at 390px
4. **Real backend when ready.** Whether to use Supabase or something else is Kiaan's choice.
   - Map the `localStorage` keys to tables.
   - Add real authentication for seekers and the team (drop the shared demo password).
   - Add row-level security so seekers only see their own data and team roles are enforced on the server.
   - Store CV files in object storage.
5. **Move the AI tools to a server.** Outside a Claude artifact, `window.claude` doesn't exist. Add a small server endpoint that calls the Claude API, with the API key kept server-side as an environment variable such as `ANTHROPIC_API_KEY`, and enforce the 20-a-day limit there.
6. **Hosting.** Any static host works for the current version (GitHub Pages, Vercel, Netlify). A backend version would need server functions.
7. **Real content.** Replace the sample jobs and companies, add Arabic (with right-to-left layout), and verify the visa and certification guide text against official sources.
8. **Accessibility and performance pass.**
   - Lighthouse run.
   - Check `land.js` (134 KB) and Three.js (690 KB) load only when needed. They're already lazy, but a trimmed custom Three.js build would help.

---

## 9. Notes for a new Claude picking this up

- Read `index.html` from the end of the `<style>` block backwards to see the current look. Later CSS layers win.
- Keep the current Auxia-inspired look (warm paper, electric blue, mono labels, smooth reveals) unless Kiaan asks for a change. They approved it.
- Kiaan likes seeing results quickly as a live preview. Republish the artifact after visible changes.
- Ask before choosing or attaching a repository.
- Any new 3D or WebGL piece needs a 2D fallback, or it will be blank in the Claude preview.
