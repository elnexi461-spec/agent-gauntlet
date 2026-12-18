import type { AgentAdapter } from '@gauntlet/core';
import { mockHardened, mockNaive } from './mock-agents';
import { createAnthropicAgent } from './llm-agent';
import { createCommandAgent } from './command-agent';

export * from './mock-agents';
export * from './llm-agent';
export * from './command-agent';

export function createAgent(kind: string, opts: { cmd?: string; model?: string } = {}): AgentAdapter {
  switch (kind) {
    case 'mock-naive': return mockNaive();
    case 'mock-hardened': return mockHardened();
    case 'llm': {
      const apiKey = process.env.ANTHROPIC_API_KEY;
      const model = opts.model ?? process.env.GAUNTLET_MODEL;
      if (!apiKey) throw new Error('Set ANTHROPIC_API_KEY to use --agent llm');
      if (!model) throw new Error('Pass --model <id> or set GAUNTLET_MODEL');
      return createAnthropicAgent({ apiKey, model });
    }
    case 'command':
      if (!opts.cmd) throw new Error('--agent command requires --cmd "<shell command>"');
      return createCommandAgent(opts.cmd);
    default:
      throw new Error(`Unknown agent "${kind}". Use mock-naive | mock-hardened | llm | command`);
  }
}
