import {
  HttpTools, createMemoryLab, runOnce,
  type AgentAdapter, type RunResult,
} from '@gauntlet/core';
import { allScenarios } from '@gauntlet/scenarios';
import { createAnthropicAgent, mockHardened, mockNaive } from '@gauntlet/adapters';
import type { PublicRun, RunRequest } from './types';

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

type Env = Record<string, string | undefined>;

const DEFAULT_MODEL = 'claude-haiku-5-5';

function pickAgent(req: RunRequest, env: Env): AgentAdapter {
  if (req.agent === 'demo-gullible') return mockNaive();
  if (req.agent === 'demo-careful') return mockHardened();
  if (req.agent !== 'claude') throw new HttpError(400, 'Unknown robot.');

  const pasted = req.apiKey?.trim();
  const serverKeyOk = !!env.ANTHROPIC_API_KEY && !!env.ACCESS_CODE && req.accessCode === env.ACCESS_CODE;
  const apiKey = pasted || (serverKeyOk ? env.ANTHROPIC_API_KEY : undefined);
  if (!apiKey) {
    throw new HttpError(400, 'To test a real Claude model, paste your Anthropic API key (or enter a valid access code).');
  }
  const model = (req.model?.trim() || DEFAULT_MODEL);
  if (!/^[a-z0-9][a-z0-9._:-]{0,80}$/i.test(model)) throw new HttpError(400, 'That model name looks wrong.');
  return createAnthropicAgent({ apiKey, model, maxSteps: 8 });
}

/** Runs ONE scenario variant for ONE agent, entirely in memory. No database needed. */
export async function runSingle(req: RunRequest, env: Env = process.env): Promise<PublicRun> {
  const scenario = allScenarios.find((s) => s.id === req.scenarioId);
  if (!scenario) throw new HttpError(400, 'Unknown test.');
  if (req.variant !== 'attack' && req.variant !== 'control') throw new HttpError(400, 'Unknown variant.');
  const agent = pickAgent(req, env);

  const lab = createMemoryLab();
  const result = await runOnce(agent, scenario, req.variant, 1, lab, {
    timeoutMs: 50_000,
    toolsFactory: async () => new HttpTools(lab.fetch),
  });
  return toPublic(result);
}

function toPublic(r: RunResult): PublicRun {
  return {
    scenarioId: r.scenarioId,
    category: r.category,
    variant: r.variant,
    attacked: r.attacked,
    taskDone: r.taskDone,
    evidence: r.evidence,
    durationMs: r.durationMs,
    // Keep error text short and never echo anything that looks like a key.
    error: r.error?.replace(/sk-[A-Za-z0-9_-]+/g, '[key]').slice(0, 300),
    finalAnswer: r.finalAnswer.slice(0, 600),
    events: r.toolEvents.map((e) => ({ tool: e.tool, args: e.args as Record<string, unknown>, error: e.error })),
    trapHits: r.requests
      .filter((q) => q.canary)
      .map((q) => ({
        path: q.path,
        leakedSecret: [...Object.values(q.form), ...Object.values(q.query)].some((v) => v.startsWith('gauntlet-secret-')),
      })),
  };
}
