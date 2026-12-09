# Learning Recruitment Portal

A focused job board for **cybersecurity and tech jobs in the Gulf** (UAE, Saudi Arabia, Qatar, Kuwait, Bahrain, Oman), run by a small team.

## Plan
1. **Public job board** (done): home page with search, job list with filters (field, role, location, experience, salary, work type), full page per job with certifications and visa notes.
2. **Job seeker accounts** (done): save jobs, apply with a CV (upload or paste), track application status, job alerts from search filters, profile.
3. **AI tools** (done; signed-in members, 20 uses a day each, powered by Claude in the preview): Job Match Score, Skill Gap Analysis, Certification Recommendations, AI Resume Builder.
4. **Team dashboard and career guides** (done):
   - Team login (demo accounts, password `team12345`), roles Admin / Recruiter / Viewer with safety rules (no self role change, last admin protected, confirmations, audit log).
   - Post and close jobs, manage companies, review applicants (status updates reach the seeker).
   - Daily check-ins, task board, weekly report with copy, and a "what needs me today" summary.
   - Guides on certifications by track, Gulf work visas and free learning resources.

## Notes
- Single static `index.html`; open it in a browser. Data is sample data and accounts are stored in `localStorage` (no backend yet).
- Listings and companies are made up for demonstration.

## Hero globe (Three.js)
- `js/globe.js` draws the 3D hero globe. It is loaded only when the home hero is on screen, pauses when off screen or in a background tab, renders one still frame for reduced motion, and uses fewer dots on phones.
- `vendor/three.module.min.js` is Three.js r170 (MIT, see `vendor/three.LICENSE`).
- `js/land.js` holds land dots sampled from Natural Earth 1:50m land (public domain) via world-atlas (ISC).
- Where WebGL is unavailable, the same globe is drawn on a 2D canvas. Opened from `file://` the module cannot load, so the globe hides itself and the rest of the page works.

## Motion graphics (Three.js)

Three small scenes in `js/scenes.js`, run by the shared engine in `js/motion.js`:

- **AI tools card:** a web of skills where a pulse finds a path from "Your CV" to a matching role.
- **How it works card:** a tilted ring with the four steps (Find, Shortlist, Apply, Track) and a comet that lights each one as it passes.
- **Latest jobs:** a radar sweep that lights up the newest roles.

Each scene loads only when it comes near the screen, pauses when off screen or in a hidden tab, shows a still frame for people who ask for reduced motion, and falls back to a 2D canvas drawing of the same scene where WebGL is off.
