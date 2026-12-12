// One entry point for the four career tools. When the AI function is live, requests go to the
// server (which holds the provider key, checks the sign-in token and enforces the daily limit).
// Otherwise the browser keyword analysis runs and the result is marked source: 'keyword'.
import { CONFIG } from '../config.js';
import { api } from './store.js';
import { matchJob, skillGap, recommendCerts, composeResume } from './analysis.js';
import { CERTS } from '../data/certifications.js';

export const aiLive = () => CONFIG.AI_LIVE && typeof api.callAi === 'function';

export async function runTool(tool, ctx) {
  if (aiLive()) {
    const input = {
      resume_text: (ctx.profile?.resume_text || '') + (ctx.extraText ? '\n' + ctx.extraText : ''),
      skills: ctx.profile?.skills || [], experience_years: ctx.profile?.experience_years ?? null,
      education: ctx.profile?.education || '', target_role: ctx.role || ctx.profile?.target_role || '',
      job_id: ctx.job?.id || null, resume_form: ctx.form || null
    };
    const out = await api.callAi(tool, input);
    const base = { tool, source: 'ai', job_id: ctx.job?.id || null, job_title: ctx.job?.title };
    if (tool === 'certs') return { ...base, target: input.target_role, items: out.items.map(i => ({ ...CERTS.find(c => c.id === i.id), reasons: i.reasons })).filter(c => c.id) };
    if (tool === 'resume') return { ...composeResume(ctx.form), ...out, source: 'ai' };
    if (tool === 'gap') return { ...base, ...out, your_skills: ctx.profile?.skills || [] };
    return { ...base, ...out };
  }
  // Small pause so the loading state is visible and the UI behaves the same as with the server.
  await new Promise(r => setTimeout(r, 350));
  switch (tool) {
    case 'match': return matchJob(ctx.profile, ctx.job, ctx.extraText);
    case 'gap': return skillGap(ctx.profile, { job: ctx.job, role: ctx.role }, ctx.jobs, ctx.extraText);
    case 'certs': return recommendCerts(ctx.profile, ctx.role, ctx.extraText);
    case 'resume': return composeResume(ctx.form);
    default: throw new Error('Unknown tool');
  }
}
