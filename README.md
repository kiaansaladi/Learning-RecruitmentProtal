# TEQFIN Careers

An IT career portal for jobs in the UAE and the wider GCC. It covers cybersecurity, FinTech, AI and data, cloud and DevOps, software development, and IT GRC.

It runs in two modes:

| Mode | When | Accounts and data | AI tools |
|---|---|---|---|
| **Demo** (default) | `SUPABASE_URL` in `js/config.js` is empty | Stored in this browser only (localStorage and IndexedDB) | Keyword analysis that runs in the browser. Labelled "AI not live yet". |
| **Live** | Supabase URL and anon key are set | Supabase Auth, Postgres with row-level security, and a private Storage bucket for resumes | Claude, through the `ai-career` Edge Function, once `AI_LIVE: true` |

All jobs and companies are **demo data**, and the site marks them that way. None of them is a real opening.

## What's in it

- **Home:** search by title or keyword and by location, featured jobs, categories, AI tools, resources and a 3D globe (with a 2D fallback).
- **Jobs:**
  - Search, plus filters for category, visa sponsorship, certification, experience, work mode, salary range, employment type and location. Filters combine and are kept in the URL.
  - Load More, a page for each job, Apply, Save, Share, and AI match.
- **UAE visa jobs:** shows the same list with the visa filter turned on.
- **Companies:** a directory, a profile for each company, and its open roles.
- **Certifications:** 12 certifications with official links, grouped by domain, with filters.
- **AI career tools:**
  - Resume Builder: editable preview, 3 templates, PDF download, print.
  - Job Match Score.
  - Skill Gap Analysis.
  - Certification Recommendations.
- **Resources:** 6 guides linking to official UAE sources.
- **Accounts:**
  - Register, log in, log out, password reset and profile with a resume upload (PDF, DOCX or TXT, 2 MB at most, checked by file contents).
  - A dashboard with saved jobs, applications and their status, AI results, and recommended jobs and certifications.
  - Applications check login, ask for consent, block duplicates, and appear in the dashboard.
- **Recruiter view:** changes an application's status, and the job seeker sees it. In demo mode any account can switch to the recruiter role. In live mode an admin sets the role in the database.

## Run it locally

There is no build step.

```bash
python3 -m http.server 8765
# open http://localhost:8765/
```

### Test

```bash
node tests/smoke.cjs      # needs Playwright; starts its own server
```

This end-to-end test makes 51 checks. They cover search and filters, accounts, resume upload, saving and applying, blocking duplicate applications, the recruiter status flow, all four tools and the PDF, password reset, mobile overflow at 390px, and console errors.

## Go live (Supabase + Claude)

Each of these steps creates an account or costs money, so the project owner does them.

1. Create a Supabase project just for this portal.
2. Set up the database. Either:
   - run `supabase/migrations/20261212000000_init.sql` and then `supabase/seed.sql` in the SQL editor, or
   - run `supabase db push` and then the seed.

   To regenerate the seed from `js/data`, run `node scripts/build-seed.mjs`.
3. Put the project URL and **anon** key in `js/config.js`. Never put the service-role key there.
4. Under Auth settings:
   - turn on email confirmation;
   - add the site URL and `<site>/#/reset` to the redirect URLs.
5. Set up the AI function:
   - `supabase functions deploy ai-career`
   - `supabase secrets set ANTHROPIC_API_KEY=... ALLOWED_ORIGINS=https://your-site`
   - Optional secrets: `AI_MODEL` (default `claude-opus-5-5`), `AI_PER_TOOL_DAILY` (default 20) and `AI_GLOBAL_DAILY` (default 500).
6. Set `AI_LIVE: true` in `js/config.js`.
7. To make someone a recruiter, run `update profiles set role = 'recruiter' where id = '<user uuid>';`

## Security notes

- Everything the site shows is HTML-escaped by the `html` template tag. Links go through `safeUrl`.
- Resumes are checked by file contents, not only by file name. In live mode they are kept in a private bucket and opened through 60-second signed links.
- Row-level security works like this:
  - Users can read and write only their own data.
  - Users can't change their own role.
  - Recruiters can update only an application's status.
- The AI function:
  - checks the user's sign-in;
  - limits each person to 20 uses a day per tool, and the whole site to a daily cap;
  - treats resumes and job text as untrusted input and checks the AI's reply against a schema;
  - never logs resume text.

## Credits

- Three.js r170 (MIT) and supabase-js 2.120.0 (MIT) are included in `vendor/`.
- Land dots come from Natural Earth (public domain) through world-atlas (ISC).
