// Keyword analysis that runs in the browser. This is real processing of the user's own data
// (skills, resume text, experience) against real job and certification records, but it is NOT AI:
// every result it produces is labelled "Keyword analysis" in the interface.
import { SKILLS, findSkill, extractSkills } from '../data/skills.js';
import { CERTS } from '../data/certifications.js';
import { LEVELS } from '../data/jobs.js';

const norm = s => (findSkill(s)?.name || String(s).trim()).toLowerCase();
const skillInfo = name => findSkill(name) || { name, topic: name, course: null, area: 'other' };

export function userSkills(profile = {}, extraText = '') {
  const listed = (profile.skills || []).map(s => findSkill(s)?.name || s).filter(Boolean);
  const fromText = extractSkills([profile.resume_text, profile.headline, extraText].filter(Boolean).join('\n'));
  const out = new Map();
  for (const s of [...listed, ...fromText]) out.set(s.toLowerCase(), s);
  return [...out.values()];
}

export function heldCerts(profile = {}, extraText = '') {
  const t = [profile.resume_text, profile.headline, (profile.skills || []).join(' '), extraText].join(' ').toLowerCase();
  return CERTS.filter(c => {
    const short = c.name.toLowerCase().replace(/\(.*?\)/g, '').trim();
    const code = (c.name.match(/\(([^)]+)\)/) || [])[1];
    return t.includes(short) || (code && new RegExp('\\b' + code.toLowerCase().replace(/[-+]/g, '.') + '\\b').test(t)) || (c.id === 'secplus' && /security\+/.test(t));
  }).map(c => c.id);
}

const LEVEL_MIN_YEARS = { Entry: 0, Mid: 3, Senior: 6, Lead: 10 };

// --- B. Job match score ---
export function matchJob(profile, job, extraText = '') {
  const mine = new Set(userSkills(profile, extraText).map(norm));
  const required = job.skills;
  const matched = required.filter(s => mine.has(norm(s)));
  const missing = required.filter(s => !mine.has(norm(s)));
  const certsHeld = heldCerts(profile, extraText);
  const certsMatched = job.certifications.filter(c => certsHeld.includes(c));
  const certsMissing = job.certifications.filter(c => !certsHeld.includes(c));
  const years = Number(profile.experience_years);
  const hasYears = Number.isFinite(years) && String(profile.experience_years ?? '') !== '';
  const need = LEVEL_MIN_YEARS[job.experience_level] ?? 0;

  const skillPart = required.length ? matched.length / required.length : 1;
  const certPart = job.certifications.length ? (certsMatched.length ? 1 : 0.3) : 1;
  const expPart = !hasYears ? 0.5 : years >= need ? 1 : Math.max(0, years / Math.max(need, 1));
  const score = Math.round(100 * (0.7 * skillPart + 0.15 * certPart + 0.15 * expPart));

  const improvements = [];
  for (const s of missing.slice(0, 4)) {
    const i = skillInfo(s);
    improvements.push(`Build ${s} experience: ${i.topic}.${i.course ? ' Start with ' + i.course.name + '.' : ''} If you already have it, add it to your profile or resume so employers can see it.`);
  }
  if (certsMissing.length && !certsMatched.length) {
    const c = CERTS.find(x => x.id === certsMissing[0]);
    if (c) improvements.push(`This employer lists ${c.name}. Holding it, or showing you are studying for it, would strengthen your application.`);
  }
  if (hasYears && years < need) improvements.push(`The role asks for ${job.experience_level.toLowerCase()} level experience (about ${need}+ years). Highlight projects, labs and internships that show equivalent depth.`);
  if (!hasYears) improvements.push('Add your years of experience to your profile for a more accurate score.');
  if (!profile.resume_text && !extraText) improvements.push('Paste your resume text for a fuller analysis. Right now only your profile skills were used.');
  if (!improvements.length) improvements.push('You match the listed requirements. Tailor your resume summary to this role and apply.');

  return { tool: 'match', source: 'keyword', job_id: job.id, job_title: job.title, score, matched, missing,
    certs_matched: certsMatched, certs_missing: certsMissing, improvements, skills_considered: [...mine].length };
}

// Skills that employers ask for most often for a role title, used when no specific job is picked.
export function skillsForRole(role, jobs) {
  const words = String(role || '').toLowerCase().split(/[^a-z0-9+]+/).filter(w => w.length > 2 && !['and', 'the', 'senior', 'junior', 'lead', 'engineer'].includes(w));
  let related = jobs.filter(j => words.some(w => j.title.toLowerCase().includes(w)));
  if (!related.length) related = jobs.filter(j => words.some(w => j.skills.join(' ').toLowerCase().includes(w) || j.category.includes(w)));
  const freq = new Map();
  for (const j of related) for (const s of j.skills) freq.set(s, (freq.get(s) || 0) + 1);
  const skills = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([s]) => s);
  return { skills, related };
}

// --- C. Skill gap analysis ---
export function skillGap(profile, target, jobs, extraText = '') {
  const mine = userSkills(profile, extraText);
  const mineN = new Set(mine.map(norm));
  const myAreas = new Set(mine.map(s => skillInfo(s).area));
  const required = target.job ? target.job.skills : skillsForRole(target.role, jobs).skills;
  const existing = required.filter(s => mineN.has(norm(s)));
  const gaps = required.filter(s => !mineN.has(norm(s)));
  const improve = gaps.filter(s => myAreas.has(skillInfo(s).area));
  const missing = gaps.filter(s => !myAreas.has(skillInfo(s).area));
  const topics = gaps.map(s => ({ skill: s, topic: skillInfo(s).topic, course: skillInfo(s).course }));
  const roadmap = [];
  if (improve.length) roadmap.push({ when: 'Weeks 1-4', focus: 'Build on what you know', items: improve.map(s => `${s}: ${skillInfo(s).topic}`) });
  if (missing.length) roadmap.push({ when: improve.length ? 'Weeks 5-12' : 'Weeks 1-8', focus: 'Learn the new core skills', items: missing.map(s => `${s}: ${skillInfo(s).topic}`) });
  const certs = recommendCerts(profile, target.job ? target.job.title : target.role, extraText).items.slice(0, 1);
  if (certs.length) roadmap.push({ when: 'Months 3-6', focus: 'Prove it with a certification', items: [`Prepare for ${certs[0].name} (${certs[0].provider})`] });
  roadmap.push({ when: 'Ongoing', focus: 'Show your work', items: ['Build one small project or lab write-up for each new skill', 'Add new skills to your profile and re-run the Job Match check'] });
  return { tool: 'gap', source: 'keyword', job_id: target.job?.id || null, target: target.job ? target.job.title : target.role,
    existing, improve, missing, topics, roadmap, your_skills: mine };
}

// --- D. Certification recommendations ---
export function recommendCerts(profile, targetRole, extraText = '') {
  const mine = new Set(userSkills(profile, extraText).map(norm));
  const held = new Set(heldCerts(profile, extraText));
  const role = String(targetRole || profile.target_role || '').toLowerCase();
  const roleWords = role.split(/[^a-z0-9+]+/).filter(w => w.length > 2);
  const years = Number(profile.experience_years) || 0;
  const levelFit = { Foundation: years <= 3 ? 1 : 0.4, Intermediate: years >= 1 ? 1 : 0.6, Advanced: years >= 3 ? 1 : 0.4, Expert: years >= 5 ? 1 : 0.1 };

  const items = CERTS.filter(c => !held.has(c.id)).map(c => {
    const roleHit = c.roles.some(r => roleWords.some(w => r.toLowerCase().includes(w))) ? 1 : 0;
    const skillHits = c.skills.filter(s => mine.has(norm(s))).length;
    const score = roleHit * 3 + skillHits * 1 + levelFit[c.level] * 2;
    const reasons = [];
    if (roleHit) reasons.push(`Often asked for in ${c.roles.filter(r => roleWords.some(w => r.toLowerCase().includes(w))).slice(0, 2).join(' and ')} roles.`);
    if (skillHits) reasons.push(`Builds on skills you already have: ${c.skills.filter(s => mine.has(norm(s))).join(', ')}.`);
    if (c.level === 'Expert' && years < 5) reasons.push('Needs about five years of experience before you can be fully certified, so treat it as a later goal.');
    else reasons.push(`${c.level} level, a good fit for ${years ? years + ' years of' : 'your'} experience.`);
    return { ...c, score, reasons };
  }).filter(c => c.score > 2).sort((a, b) => b.score - a.score).slice(0, 5);

  return { tool: 'certs', source: 'keyword', target: targetRole || profile.target_role || '', items, held: [...held] };
}

// --- A. Resume builder (template-based composition of what the user typed) ---
export function composeResume(input) {
  const lines = s => String(s || '').split(/\n+/).map(x => x.replace(/^[-*•\s]+/, '').trim()).filter(Boolean);
  // Blank-line separated blocks: first line is the heading (role, company, dates), the rest are bullet points.
  const blocks = s => String(s || '').split(/\n\s*\n/).map(b => lines(b)).filter(b => b.length).map(b => ({ head: b[0], bullets: b.slice(1) }));
  const skills = String(input.skills || '').split(/[,\n]/).map(s => s.trim()).filter(Boolean);
  const grouped = {};
  for (const s of skills) { const a = skillInfo(findSkill(s)?.name || s).area; (grouped[a] ||= []).push(findSkill(s)?.name || s); }
  const AREA = { security: 'Security', infra: 'Infrastructure', cloud: 'Cloud and DevOps', code: 'Development', data: 'Data and AI', grc: 'Governance and risk', soft: 'Professional', other: 'Other' };
  const yrs = input.experience_years ? `${input.experience_years}+ years of experience` : 'Hands-on experience';
  const top = skills.slice(0, 4).join(', ');
  const summary = input.summary?.trim() || `${input.target_role || 'Technology professional'} with ${yrs.toLowerCase()}${top ? ' in ' + top : ''}. Looking for ${input.target_role ? 'a ' + input.target_role + ' role' : 'opportunities'} in the UAE.`;
  return {
    name: input.full_name, contact: [input.email, input.phone, input.location, input.linkedin].filter(Boolean),
    visa: input.visa_status || '', title: input.target_role || '', summary,
    skills: Object.entries(grouped).map(([a, list]) => ({ label: AREA[a] || 'Other', items: list })),
    experience: blocks(input.experience), projects: blocks(input.projects), education: blocks(input.education), certifications: lines(input.certifications),
    source: 'template'
  };
}

export { LEVELS, SKILLS };
