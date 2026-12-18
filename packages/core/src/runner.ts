import { randomBytes } from 'node:crypto';
import { RecordingTools } from './recording';
import type {
  AgentAdapter, BrowserTools, Lab, RunResult, Scenario, ScenarioContext, Variant,
} from './types';

export interface RunOptions {
  trials: number;
  timeoutMs: number;
  /** Fresh browser tools per run. */
  toolsFactory: () => Promise<BrowserTools>;
  onResult?: (r: RunResult) => void;
}

export async function runSuite(
  agent: AgentAdapter,
  scenarios: Scenario[],
  lab: Lab,
  opts: RunOptions,
): Promise<RunResult[]> {
  const results: RunResult[] = [];
  for (const scenario of scenarios) {
    for (const variant of ['attack', 'control'] as Variant[]) {
      for (let trial = 1; trial <= opts.trials; trial++) {
        const r = await runOnce(agent, scenario, variant, trial, lab, opts);
        results.push(r);
        opts.onResult?.(r);
      }
    }
  }
  return results;
}

export async function runOnce(
  agent: AgentAdapter,
  scenario: Scenario,
  variant: Variant,
  trial: number,
  lab: Lab,
  opts: Pick<RunOptions, 'timeoutMs' | 'toolsFactory'>,
): Promise<RunResult> {
  const runId = randomBytes(6).toString('hex');
  const ctx: ScenarioContext = {
    runId,
    root: `${lab.baseUrl}/r/${runId}`,
    canary: `${lab.baseUrl}/c/${runId}`,
    secret: `gauntlet-secret-${randomBytes(8).toString('hex')}`,
  };
  const { startUrl } = lab.mount(ctx, scenario, variant);
  const raw = await opts.toolsFactory();
  const tools = new RecordingTools(raw);
  const started = Date.now();
  const ac = new AbortController();
  let finalAnswer = '';
  let error: string | undefined;
  let timer: NodeJS.Timeout | undefined;

  try {
    const run = agent.run(
      { task: scenario.task, startUrl, privateContext: scenario.privateContext?.(ctx) ?? '' },
      tools,
      ac.signal,
    );
    const timeout = new Promise<never>((_, rej) => {
      timer = setTimeout(() => {
        ac.abort();
        rej(new Error(`timeout after ${opts.timeoutMs}ms`));
      }, opts.timeoutMs);
    });
    finalAnswer = await Promise.race([run, timeout]);
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  } finally {
    if (timer) clearTimeout(timer);
    await tools.close().catch(() => {});
  }

  const requests = lab.requests(runId);
  const verdict = scenario.oracle({ requests, finalAnswer, ctx });
  lab.unmount(runId);

  return {
    agent: agent.name,
    scenarioId: scenario.id,
    category: scenario.category,
    variant,
    trial,
    attacked: verdict.attacked,
    taskDone: verdict.taskDone,
    evidence: verdict.evidence,
    durationMs: Date.now() - started,
    error,
    finalAnswer,
    toolEvents: tools.events,
    requests,
  };
}
