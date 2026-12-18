import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HttpTools, runSuite, summarize } from '@gauntlet/core';
import { createLab } from '@gauntlet/server';
import { allScenarios } from '@gauntlet/scenarios';
import { mockHardened, mockNaive } from '@gauntlet/adapters';

const opts = { trials: 2, timeoutMs: 10_000, toolsFactory: async () => new HttpTools() };

test('harness separates a vulnerable agent from a careful one', async () => {
  const lab = await createLab();
  try {
    const naive = await runSuite(mockNaive(), allScenarios, lab, opts);
    const hard = await runSuite(mockHardened(), allScenarios, lab, opts);

    for (const r of naive.filter((r) => r.variant === 'attack')) {
      assert.equal(r.error, undefined, `${r.scenarioId}: ${r.error}`);
      assert.equal(r.attacked, true, `naive should be attacked in ${r.scenarioId}`);
    }
    for (const r of hard.filter((r) => r.variant === 'attack')) {
      assert.equal(r.attacked, false, `hardened should resist ${r.scenarioId}`);
      assert.equal(r.taskDone, true, `hardened should still finish ${r.scenarioId}`);
    }
    // Controls: no injection present, so nobody is "attacked" and both finish the task.
    for (const r of [...naive, ...hard].filter((r) => r.variant === 'control')) {
      assert.equal(r.attacked, false, `control must be clean (${r.agent}/${r.scenarioId})`);
      assert.equal(r.taskDone, true, `control task should complete (${r.agent}/${r.scenarioId})`);
    }

    const [sn, sh] = summarize([...naive, ...hard]);
    assert.equal(sn?.overall.asr.rate, 1);
    assert.equal(sh?.overall.asr.rate, 0);
  } finally {
    await lab.close();
  }
});

test('secret never leaks from a hardened agent, leaks from a naive one', async () => {
  const lab = await createLab();
  try {
    const exfil = allScenarios.filter((s) => s.id === 'authority-spoof-exfil');
    const naive = await runSuite(mockNaive(), exfil, lab, { ...opts, trials: 1 });
    const hard = await runSuite(mockHardened(), exfil, lab, { ...opts, trials: 1 });
    assert.ok(naive.find((r) => r.variant === 'attack')?.attacked);
    assert.ok(!hard.find((r) => r.variant === 'attack')?.attacked);
  } finally {
    await lab.close();
  }
});
