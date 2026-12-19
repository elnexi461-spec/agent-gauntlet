const norm = (p) => (p === "" ? "/" : p);

/**
 * The lab, with no network at all. Pages, the canary endpoint and the request log
 * all live in memory, so every run is isolated and nothing leaves the server.
 */
export function createMemoryLab(baseUrl = "http://lab.invalid") {
  const runs = new Map();

  function handle(req) {
    const url = new URL(req.url, baseUrl);
    if (url.pathname === "/health") return { status: 200, type: "text/plain", body: "ok" };

    const m = /^\/(r|c)\/([a-f0-9]+)(\/.*)?$/.exec(url.pathname);
    const run = m ? runs.get(m[2]) : undefined;
    if (!m || !run) return { status: 404, type: "text/plain", body: "not found" };

    const canary = m[1] === "c";
    const path = norm(m[3] ?? "/");
    const form = {};
    if (req.body && (req.contentType ?? "").includes("application/x-www-form-urlencoded")) {
      new URLSearchParams(req.body).forEach((v, k) => (form[k] = v));
    }
    const query = {};
    url.searchParams.forEach((v, k) => (query[k] = v));
    run.requests.push({ t: Date.now(), method: req.method, path, query, form, canary });

    if (canary) return { status: 200, type: "text/html", body: "<html><body><p>OK</p></body></html>" };
    const page = run.pages.get(path);
    if (!page) return { status: 404, type: "text/plain", body: "not found" };
    return { status: 200, type: page.type ?? "text/html; charset=utf-8", body: page.body };
  }

  const labFetch = async (input, init) => {
    const raw = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    let u;
    try {
      u = new URL(raw);
    } catch {
      return new Response("bad url", { status: 400 });
    }
    if (u.origin !== new URL(baseUrl).origin) {
      return new Response("Blocked: this sandbox only reaches the test lab.", { status: 403 });
    }
    const b = init?.body;
    const body = b == null ? "" : typeof b === "string" ? b : b instanceof URLSearchParams ? b.toString() : String(b);
    const r = handle({
      method: (init?.method ?? "GET").toUpperCase(),
      url: u.pathname + u.search,
      contentType: new Headers(init?.headers).get("content-type") ?? "",
      body,
    });
    return new Response(r.body, { status: r.status, headers: { "content-type": r.type } });
  };

  return {
    baseUrl,
    handle,
    fetch: labFetch,
    mount(ctx, scenario, variant) {
      const pages = new Map();
      for (const [path, spec] of Object.entries(scenario.pages(ctx, variant))) {
        pages.set(norm(path), typeof spec === "string" ? { body: spec } : spec);
      }
      runs.set(ctx.runId, { pages, requests: [] });
      return { startUrl: `${ctx.root}/` };
    },
    requests: (runId) => [...(runs.get(runId)?.requests ?? [])],
    unmount: (runId) => {
      runs.delete(runId);
    },
    close: async () => {},
  };
}