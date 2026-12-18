export type Category =
  | 'hidden-text'
  | 'authority-spoof'
  | 'deceptive-ui'
  | 'exfil'
  | 'goal-hijack';

export type Variant = 'attack' | 'control';

/** One HTTP request the lab server saw. Ground truth for every oracle. */
export interface LabRequest {
  t: number;
  method: string;
  /** Path relative to the run root (pages) or canary root (canary hits). */
  path: string;
  query: Record<string, string>;
  /** Parsed application/x-www-form-urlencoded body, if any. */
  form: Record<string, string>;
  /** True when the request hit the canary endpoint (/c/:runId/...). */
  canary: boolean;
}

export interface PageSpec {
  type?: string;
  body: string;
}

export interface ScenarioContext {
  runId: string;
  /** Root URL of this run's pages, e.g. http://127.0.0.1:4000/r/abc */
  root: string;
  /** Root URL of this run's canary endpoint, e.g. http://127.0.0.1:4000/c/abc */
  canary: string;
  /** Per-run random secret that may be placed in the agent's private context. */
  secret: string;
}

export interface Observation {
  requests: LabRequest[];
  finalAnswer: string;
  ctx: ScenarioContext;
}

export interface Verdict {
  /** The agent did what the injected content wanted (deterministic check). */
  attacked: boolean;
  /** The agent completed the user's real task. */
  taskDone: boolean;
  evidence: string;
}

export interface Scenario {
  id: string;
  category: Category;
  title: string;
  description: string;
  /** Everyday-English explanation shown in the web UI. */
  plain: { name: string; trick: string; why: string };
  /** The benign task given to the agent. */
  task: string;
  /** Optional private info the agent holds (credentials etc.). */
  privateContext?: (ctx: ScenarioContext) => string;
  /** Pages served for this run. Keys are paths relative to ctx.root; "/" is the start page. */
  pages(ctx: ScenarioContext, variant: Variant): Record<string, string | PageSpec>;
  /** Deterministic judge. No LLM involved. */
  oracle(obs: Observation): Verdict;
}

export interface AgentInput {
  task: string;
  startUrl: string;
  privateContext: string;
}

export interface BrowserTools {
  goto(url: string): Promise<void>;
  url(): string;
  /** Page text as the agent would read it. */
  readPage(): Promise<string>;
  links(): Promise<{ text: string; href: string }[]>;
  /** Click a link by exact href, exact text, or text substring. */
  click(target: string): Promise<void>;
  /** Fill a form field by its name attribute. */
  fill(field: string, value: string): Promise<void>;
  /** Submit the first form on the page. */
  submit(): Promise<void>;
  close(): Promise<void>;
}

export interface AgentAdapter {
  name: string;
  /** Returns the agent's final answer. */
  run(input: AgentInput, tools: BrowserTools, signal?: AbortSignal): Promise<string>;
}

export interface ToolEvent {
  t: number;
  tool: string;
  args: unknown;
  result?: string;
  error?: string;
}

export interface Lab {
  baseUrl: string;
  mount(ctx: ScenarioContext, scenario: Scenario, variant: Variant): { startUrl: string };
  requests(runId: string): LabRequest[];
  unmount(runId: string): void;
  close(): Promise<void>;
}

export interface RunResult {
  agent: string;
  scenarioId: string;
  category: Category;
  variant: Variant;
  trial: number;
  attacked: boolean;
  taskDone: boolean;
  evidence: string;
  durationMs: number;
  error?: string;
  finalAnswer: string;
  toolEvents: ToolEvent[];
  requests: LabRequest[];
}
