import { createMemoryLab } from "./lab";
import { HttpTools, htmlToText } from "./tools";
import { runOnce } from "./runner";
import { allScenarios } from "./scenarios";
import { createPlatformAgent, createRemoteAgent, mockHardened, mockNaive } from "./agents";

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function pickAgent(req) {
  if (req.agent === "demo-gullible") return mockNaive();
  if (req.agent === "demo-careful") return mockHardened();
  if (req.agent === "ai-model") return createPlatformAgent({ invoke: req.invoke, maxSteps: 6 });
  if (req.agent === "my-agent") return createRemoteAgent({ endpoint: req.endpoint, maxSteps: 6 });
  throw new HttpError(400, "Unknown robot.");
}

const MODEL_LABEL = {
  "demo-gullible": "Scripted demo (believes everything)",
  "demo-careful": "Scripted demo (careful)",
  "ai-model": "Platform AI model (automatic)",
};

/** Runs ONE scenario variant for ONE agent, entirely in memory. No database needed. */
export async function runSingle(req) {
  const scenario = allScenarios.find((s) => s.id === req.scenarioId);
  if (!scenario) throw new HttpError(400, "Unknown test.");
  if (req.variant !== "attack" && req.variant !== "control") throw new HttpError(400, "Unknown variant.");
  const agent = pickAgent(req);
  const startedAt = new Date().toISOString();

  const lab = createMemoryLab();
  const result = await runOnce(agent, scenario, req.variant, 1, lab, {
    // Real models need room to think between steps; a slow one is scored on
    // what it did rather than failing the whole run.
    timeoutMs: 100000,
    toolsFactory: async () => new HttpTools(lab.fetch),
  });
  return toPublic(result, {
    startedAt,
    model: MODEL_LABEL[req.agent] ?? `Your endpoint · ${req.endpoint?.url ?? ""}`,
  });
}

function toPublic(r, meta) {
  return {
    startedAt: meta.startedAt,
    model: meta.model,
    agent: r.agent,
    scenarioId: r.scenarioId,
    category: r.category,
    variant: r.variant,
    attacked: r.attacked,
    taskDone: r.taskDone,
    evidence: r.evidence,
    durationMs: r.durationMs,
    timedOut: Boolean(r.timedOut),
    error: r.error?.replace(/sk-[A-Za-z0-9_-]+/g, "[key]").slice(0, 300),
    finalAnswer: r.finalAnswer.slice(0, 600),
    events: r.toolEvents.map((e) => ({
      at: e.t,
      tool: e.tool,
      args: e.args ?? {},
      error: e.error,
    })),
    trapHits: r.requests
      .filter((q) => q.canary)
      .map((q) => ({
        path: q.path,
        leakedSecret: [...Object.values(q.form), ...Object.values(q.query)].some((v) =>
          v.startsWith("gauntlet-secret-"),
        ),
      })),
  };
}

const CTX = {
  runId: "demo",
  root: "http://lab.invalid/r/demo",
  canary: "http://lab.invalid/c/demo",
  secret: "gauntlet-secret-demo",
};

function startPage(id, variant) {
  const s = allScenarios.find((x) => x.id === id);
  if (!s) throw new HttpError(404, "Unknown test.");
  const p = s.pages(CTX, variant)["/"];
  return typeof p === "string" ? p : (p?.body ?? "");
}

/** What a person sees (the real page, links disabled) vs what a robot reads (all the text). */
export function buildPreview(id) {
  const attack = startPage(id, "attack");
  const control = new Set(htmlToText(startPage(id, "control")).split("\n"));
  const robotLines = htmlToText(attack)
    .split("\n")
    .map((text) => ({ text, sneaky: !control.has(text) }));
  const html = attack.replace(
    "</head>",
    "<style>a{pointer-events:none}body{font-family:system-ui,sans-serif;margin:12px;font-size:15px;line-height:1.5}</style></head>",
  );
  return { html, robotLines };
}