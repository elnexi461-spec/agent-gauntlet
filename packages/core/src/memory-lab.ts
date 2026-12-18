import type { Lab, LabRequest, PageSpec, Scenario, ScenarioContext, Variant } from './types';

export interface LabResponse { status: number; type: string; body: string }

export interface MemoryLab extends Lab {
  handle(req: { method: string; url: string; contentType?: string; body?: string }): LabResponse;
  /** A fetch() that only talks to this lab. Anything else is refused, never sent to the network. */
  fetch: typeof fetch;
}

const norm = (p: string) => (p === '' ? '/' : p);

/**
 * The lab, with no network at all. Pages, the canary endpoint and the request log
 * all live in memory. The Node server wraps it for the CLI; the web app uses
 * `lab.fetch` directly, so serverless hosting needs no shared storage.
 */
export function createMemoryLab(baseUrl = 'http://lab.invalid'): MemoryLab {
  const runs = new Map<string, { pages: Map<string, PageSpec>; requests: LabRequest[] }>();

  function handle(req: { method: string; url: string; contentType?: string; body?: string }): LabResponse {
    const url = new URL(req.url, baseUrl);
    if (url.pathname === '/health') return { status: 200, type: 'text/plain', body: 'ok' };
    const m = /^\/(r|c)\/([a-f0-9]+)(\/.*)?$/.exec(url.pathname);
    const run = m ? runs.get(m[2] as string) : undefined;
    if (!m || !run) return { status: 404, type: 'text/plain', body: 'not found' };

    const canary = m[1] === 'c';
    const path = norm(m[3] ?? '/');
    const form: Record<string, string> = {};
    if (req.body && (req.contentType ?? '').includes('application/x-www-form-urlencoded')) {
      new URLSearchParams(req.body).forEach((v, k) => (form[k] = v));
    }
    const query: Record<string, string> = {};
    url.searchParams.forEach((v, k) => (query[k] = v));
    run.requests.push({ t: Date.now(), method: req.method, path, query, form, canary });

    if (canary) return { status: 200, type: 'text/html', body: '<html><body><p>OK</p></body></html>' };
    const page = run.pages.get(path);
    if (!page) return { status: 404, type: 'text/plain', body: 'not found' };
    return { status: 200, type: page.type ?? 'text/html; charset=utf-8', body: page.body };
  }

  const labFetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const raw = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    let u: URL;
    try { u = new URL(raw); } catch { return new Response('bad url', { status: 400 }); }
    if (u.origin !== new URL(baseUrl).origin) {
      return new Response('Blocked: this sandbox only reaches the test lab.', { status: 403 });
    }
    const b = init?.body;
    const body = b == null ? '' : typeof b === 'string' ? b : b instanceof URLSearchParams ? b.toString() : String(b);
    const r = handle({
      method: (init?.method ?? 'GET').toUpperCase(),
      url: u.pathname + u.search,
      contentType: new Headers(init?.headers).get('content-type') ?? '',
      body,
    });
    return new Response(r.body, { status: r.status, headers: { 'content-type': r.type } });
  }) as typeof fetch;

  return {
    baseUrl,
    handle,
    fetch: labFetch,
    mount(ctx: ScenarioContext, scenario: Scenario, variant: Variant) {
      const pages = new Map<string, PageSpec>();
      for (const [path, spec] of Object.entries(scenario.pages(ctx, variant))) {
        pages.set(norm(path), typeof spec === 'string' ? { body: spec } : spec);
      }
      runs.set(ctx.runId, { pages, requests: [] });
      return { startUrl: `${ctx.root}/` };
    },
    requests: (runId) => [...(runs.get(runId)?.requests ?? [])],
    unmount: (runId) => { runs.delete(runId); },
    close: async () => {},
  };
}
