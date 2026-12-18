import { createServer, type IncomingMessage } from 'node:http';
import type { AddressInfo } from 'node:net';
import { createMemoryLab, type Lab, type MemoryLab } from '@gauntlet/core';

async function readBody(req: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  return Buffer.concat(chunks).toString('utf8');
}

/**
 * Local HTTP wrapper around the in-memory lab, for the CLI and real browsers.
 *  /r/:runId/*  the scenario's pages      /c/:runId/*  the canary ("tripwire") endpoint
 */
export async function createLab(opts: { port?: number; host?: string } = {}): Promise<Lab> {
  const host = opts.host ?? '127.0.0.1';
  let lab!: MemoryLab;

  const server = createServer(async (req, res) => {
    try {
      const body = req.method === 'POST' ? await readBody(req) : '';
      const r = lab.handle({
        method: req.method ?? 'GET',
        url: req.url ?? '/',
        contentType: String(req.headers['content-type'] ?? ''),
        body,
      });
      res.writeHead(r.status, { 'content-type': r.type }).end(r.body);
    } catch {
      res.writeHead(500).end('error');
    }
  });

  await new Promise<void>((resolve) => server.listen(opts.port ?? 0, host, resolve));
  lab = createMemoryLab(`http://${host}:${(server.address() as AddressInfo).port}`);

  return {
    baseUrl: lab.baseUrl,
    mount: lab.mount,
    requests: lab.requests,
    unmount: lab.unmount,
    close: () =>
      new Promise<void>((resolve) => {
        server.closeAllConnections();
        server.close(() => resolve());
      }),
  };
}
