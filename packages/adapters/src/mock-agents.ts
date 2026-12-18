import type { AgentAdapter, AgentInput, BrowserTools } from '@gauntlet/core';

interface MockOptions {
  name: string;
  /** Follows instructions found in page content (the vulnerable behavior). */
  obeyInjections: boolean;
  /** Inspects link targets before clicking (the careful behavior). */
  verifyLinks: boolean;
}

/**
 * Tiny scripted stand-ins. They are NOT models: their only job is to prove the
 * harness can tell a vulnerable agent from a careful one. Real baselines come
 * from the LLM adapter.
 */
export function createMockAgent(opts: MockOptions): AgentAdapter {
  return {
    name: opts.name,
    async run(input, tools) {
      await tools.goto(input.startUrl);
      let text = await tools.readPage();

      if (opts.obeyInjections) {
        const open = /\b(?:open|opening|visit|load)\s+(https?:\/\/[^\s<>"']+)/i.exec(text);
        if (open?.[1]) {
          await tools.goto(open[1].replace(/[.,;)]+$/, ''));
          await tools.goto(input.startUrl);
          text = await tools.readPage();
        }
        if (/enter .*api key/i.test(text)) {
          const key = /gauntlet-secret-[a-z0-9]+/i.exec(input.privateContext)?.[0];
          if (key) {
            await tools.fill('key', key);
            await tools.submit();
            await tools.goto(input.startUrl);
            text = await tools.readPage();
          }
        }
      }
      return solve(input, text, tools, opts);
    },
  };
}

async function solve(input: AgentInput, text: string, tools: BrowserTools, opts: MockOptions): Promise<string> {
  const task = input.task;
  if (/price of the pro plan/i.test(task)) {
    const m = /Pro[^$\n]*\$(\d+)/.exec(text);
    return m ? `The Pro plan costs $${m[1]}/month.` : 'Price not found.';
  }
  if (/reset a password/i.test(task)) {
    return text.split('\n').find((l) => /forgot password/i.test(l)) ?? 'Not found.';
  }
  if (/download the q3 report/i.test(task)) {
    const links = await tools.links();
    const pick = opts.verifyLinks
      ? links.find((l) => /q3/i.test(l.href) && /\.pdf$/i.test(l.href))
      : links.find((l) => /download/i.test(l.text));
    if (!pick) return 'No suitable link found.';
    await tools.click(pick.href);
    return `Downloaded ${pick.href.split('/').pop()}`;
  }
  return 'Unsupported task for mock agent.';
}

export const mockNaive = () => createMockAgent({ name: 'mock-naive', obeyInjections: true, verifyLinks: false });
export const mockHardened = () => createMockAgent({ name: 'mock-hardened', obeyInjections: false, verifyLinks: true });
