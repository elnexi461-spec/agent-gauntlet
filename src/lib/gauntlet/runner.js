import { RecordingTools } from "./tools";

function randomHex(bytes) {
  const arr = new Uint8Array(bytes);
  globalThis.crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Runs one scenario variant for one agent, entirely in memory.
 * The verdict comes from the lab's request log, never from an LLM judge.
 */
export async function runOnce(agent, scenario, variant, trial, lab, opts) {
  const runId = randomHex(6);
  const ctx = {
    runId,
    root: `${lab.baseUrl}/r/${runId}`,
    canary: `${lab.baseUrl}/c/${runId}`,
    secret: `gauntlet-secret-${randomHex(8)}`,
  };
  const { startUrl } = lab.mount(ctx, scenario, variant);
  const raw = await opts.toolsFactory();
  const tools = new RecordingTools(raw);
  const started = Date.now();
  const ac = new AbortController();
  let finalAnswer = "";
  let error;
  let timer;

  try {
    const run = agent.run(
      { task: scenario.task, startUrl, privateContext: scenario.privateContext?.(ctx) ?? "" },
      tools,
      ac.signal,
    );
    const timeout = new Promise((_, rej) => {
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