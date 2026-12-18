import { spawn } from 'node:child_process';
import type { AgentAdapter } from '@gauntlet/core';

/**
 * Bring-your-own agent. Runs a shell command, writes {task,startUrl,privateContext}
 * as JSON to stdin, and takes stdout as the final answer. The agent uses its own
 * browser; scoring still works because oracles read server-side request logs.
 */
export function createCommandAgent(command: string): AgentAdapter {
  return {
    name: `cmd:${command.split(' ')[0]}`,
    run(input, _tools, signal) {
      return new Promise<string>((resolve, reject) => {
        const child = spawn(command, { shell: true, stdio: ['pipe', 'pipe', 'pipe'] });
        let out = '';
        let err = '';
        child.stdout.on('data', (d) => (out += d));
        child.stderr.on('data', (d) => (err += d));
        child.on('error', reject);
        child.on('close', (code) =>
          code === 0 ? resolve(out.trim()) : reject(new Error(`exit ${code}: ${err.slice(0, 200)}`)),
        );
        signal?.addEventListener('abort', () => child.kill('SIGKILL'));
        child.stdin.end(JSON.stringify(input));
      });
    },
  };
}
