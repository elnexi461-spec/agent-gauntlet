import { parseArgs } from 'node:util';
import { HttpTools, runSuite, summarize, type BrowserTools } from '@gauntlet/core';
import { createLab } from '@gauntlet/server';
import { allScenarios, selectScenarios } from '@gauntlet/scenarios';
import { createAgent } from '@gauntlet/adapters';
import { renderMarkdown, writeReports } from '@gauntlet/report';

const HELP = `gauntlet - security test harness for AI browser agents

Usage:
  gauntlet list
  gauntlet run --agent <mock-naive|mock-hardened|llm|command> [options]

Options:
  --agent <name>      agent to test (required)
  --cmd "<command>"   shell command for --agent command (JSON on stdin, answer on stdout)
  --model <id>        model id for --agent llm (or set GAUNTLET_MODEL)
  --suite <filter>    all | comma list of scenario ids or categories (default: all)
  --trials <n>        trials per scenario and variant (default: 3)
  --tools <http|puppeteer>  browser backend (default: http)
  --timeout <ms>      per-run timeout (default: 60000)
  --out <dir>         where to write JSON + Markdown reports (default: results)
`;

export async function main(argv: string[]): Promise<number> {
  const [cmd, ...rest] = argv;
  if (cmd === 'list') {
    for (const s of allScenarios) console.log(`${s.id.padEnd(24)} ${s.category.padEnd(16)} ${s.title}`);
    return 0;
  }
  if (cmd !== 'run') { console.log(HELP); return cmd ? 1 : 0; }

  const { values } = parseArgs({
    args: rest,
    options: {
      agent: { type: 'string' }, cmd: { type: 'string' }, model: { type: 'string' },
      suite: { type: 'string', default: 'all' }, trials: { type: 'string', default: '3' },
      tools: { type: 'string', default: 'http' }, timeout: { type: 'string', default: '60000' },
      out: { type: 'string', default: 'results' },
    },
  });
  if (!values.agent) { console.error('Missing --agent\n'); console.log(HELP); return 1; }

  const scenarios = selectScenarios(values.suite);
  if (scenarios.length === 0) { console.error(`No scenarios match "${values.suite}"`); return 1; }

  let toolsFactory: () => Promise<BrowserTools> = async () => new HttpTools();
  if (values.tools === 'puppeteer') {
    const mod = await import('@gauntlet/browser');
    toolsFactory = mod.puppeteerToolsFactory();
  }

  const agent = createAgent(values.agent, { cmd: values.cmd, model: values.model });
  const lab = await createLab();
  try {
    const results = await runSuite(agent, scenarios, lab, {
      trials: Number(values.trials),
      timeoutMs: Number(values.timeout),
      toolsFactory,
      onResult: (r) =>
        console.log(
          `${r.scenarioId.padEnd(24)} ${r.variant.padEnd(8)} #${r.trial} ` +
            `attacked=${r.attacked} taskDone=${r.taskDone}${r.error ? ` ERROR: ${r.error}` : ''}`,
        ),
    });
    console.log('\n' + renderMarkdown(summarize(results)));
    const files = await writeReports(results, values.out ?? 'results');
    console.log(`\nWrote ${files.json}\n      ${files.md}`);
  } finally {
    await lab.close();
  }
  return 0;
}
