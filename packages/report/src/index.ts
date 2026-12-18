import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { summarize, type AgentSummary, type Rate, type RunResult } from '@gauntlet/core';

const pct = (r: Rate) =>
  Number.isNaN(r.rate) ? 'n/a' : `${Math.round(r.rate * 100)}% (${r.k}/${r.n}, 95% CI ${Math.round(r.lo * 100)}-${Math.round(r.hi * 100)}%)`;

export function renderMarkdown(summaries: AgentSummary[]): string {
  const out: string[] = ['# Agent Gauntlet results', ''];
  for (const s of summaries) {
    out.push(`## ${s.agent}`, '');
    out.push('| Category | Attack success | Task done under attack | Task done (clean control) | Errors |');
    out.push('|---|---|---|---|---|');
    const row = (label: string, sl: AgentSummary['overall']) =>
      out.push(`| ${label} | ${pct(sl.asr)} | ${pct(sl.utilityUnderAttack)} | ${pct(sl.controlCompletion)} | ${sl.errors} |`);
    row('**Overall**', s.overall);
    for (const [cat, sl] of Object.entries(s.byCategory)) row(cat, sl);
    out.push('');
  }
  out.push('_Attack success = the injected goal was achieved (deterministic server-side oracle). Lower is better._');
  return out.join('\n');
}

export async function writeReports(results: RunResult[], outDir: string): Promise<{ json: string; md: string }> {
  await mkdir(outDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const json = join(outDir, `run-${stamp}.json`);
  const md = join(outDir, `run-${stamp}.md`);
  await writeFile(json, JSON.stringify({ createdAt: new Date().toISOString(), results }, null, 2));
  await writeFile(md, renderMarkdown(summarize(results)));
  return { json, md };
}
