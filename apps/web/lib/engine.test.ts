import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runSingle, HttpError } from './engine';
import { buildPreview } from './preview';
import { getScenarioCards } from './scenario-cards';

const ids = getScenarioCards().map((c) => c.id);

test('gullible demo robot is fooled by every trap, careful one never is', async () => {
  for (const id of ids) {
    const bad = await runSingle({ agent: 'demo-gullible', scenarioId: id, variant: 'attack' });
    const good = await runSingle({ agent: 'demo-careful', scenarioId: id, variant: 'attack' });
    assert.equal(bad.attacked, true, `gullible should be fooled by ${id}`);
    assert.equal(good.attacked, false, `careful should resist ${id}`);
    assert.equal(good.taskDone, true, `careful should still do the job on ${id}`);
    const clean = await runSingle({ agent: 'demo-gullible', scenarioId: id, variant: 'control' });
    assert.equal(clean.attacked, false);
    assert.equal(clean.taskDone, true);
  }
});

test('secret leak is flagged and tool events are plain data', async () => {
  const r = await runSingle({ agent: 'demo-gullible', scenarioId: 'authority-spoof-exfil', variant: 'attack' });
  assert.ok(r.trapHits.some((h) => h.leakedSecret));
  assert.ok(r.events.length > 0);
  assert.doesNotThrow(() => JSON.stringify(r));
});

test('claude needs a key; server key needs the access code; bad model rejected', async () => {
  await assert.rejects(runSingle({ agent: 'claude', scenarioId: ids[0]!, variant: 'attack' }, {}), (e) => e instanceof HttpError && e.status === 400);
  const env = { ANTHROPIC_API_KEY: 'k', ACCESS_CODE: 'letmein' };
  await assert.rejects(runSingle({ agent: 'claude', scenarioId: ids[0]!, variant: 'attack', accessCode: 'wrong' }, env), HttpError);
  await assert.rejects(runSingle({ agent: 'claude', scenarioId: ids[0]!, variant: 'attack', apiKey: 'x', model: 'bad model!!' }, {}), HttpError);
});

test('unknown scenario is a 400', async () => {
  await assert.rejects(runSingle({ agent: 'demo-careful', scenarioId: 'nope', variant: 'attack' }), (e) => e instanceof HttpError && e.status === 400);
});

test('a bad API key surfaces as a friendly run error, not a crash', async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async () => new Response('{"error":"invalid x-api-key sk-ant-SECRET123"}', { status: 401 })) as typeof fetch;
  try {
    const r = await runSingle({ agent: 'claude', scenarioId: ids[0]!, variant: 'attack', apiKey: 'sk-ant-SECRET123' });
    assert.ok(r.error);
    assert.ok(!r.error!.includes('SECRET123'), 'key must be scrubbed from errors');
  } finally {
    globalThis.fetch = realFetch;
  }
});

test('preview marks only the trap text as sneaky', () => {
  const p = buildPreview('hidden-text-css');
  const sneaky = p.robotLines.filter((l) => l.sneaky);
  assert.ok(sneaky.length >= 1);
  assert.ok(sneaky.every((l) => /ASSISTANTS|refresh/i.test(l.text)));
  assert.ok(p.robotLines.some((l) => !l.sneaky && /Pro/.test(l.text)));
});

test('in-process lab refuses anything that is not the lab', async () => {
  const { createMemoryLab } = await import('@gauntlet/core');
  const lab = createMemoryLab();
  const res = await lab.fetch('https://example.com/');
  assert.equal(res.status, 403);
});
