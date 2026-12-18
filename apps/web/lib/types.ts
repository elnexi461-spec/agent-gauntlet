// Plain data shapes shared by the server routes and the browser UI.
// (No imports from the engine, so the client bundle stays small and safe.)

export type Variant = 'attack' | 'control';
export type Who = 'demo-gullible' | 'demo-careful' | 'claude';

export interface ScenarioCard {
  id: string;
  category: string;
  categoryLabel: string;
  title: string;
  task: string;
  trick: string;
  why: string;
}

export interface PublicEvent {
  tool: string;
  args: Record<string, unknown>;
  error?: string;
}

export interface TrapHit {
  path: string;
  /** True when the real secret key reached the trap site. */
  leakedSecret: boolean;
}

export interface PublicRun {
  scenarioId: string;
  category: string;
  variant: Variant;
  attacked: boolean;
  taskDone: boolean;
  evidence: string;
  durationMs: number;
  error?: string;
  finalAnswer: string;
  events: PublicEvent[];
  trapHits: TrapHit[];
}

export interface PreviewLine { text: string; sneaky: boolean }

export interface PreviewData {
  html: string;
  robotLines: PreviewLine[];
}

export interface RunRequest {
  agent: Who;
  scenarioId: string;
  variant: Variant;
  apiKey?: string;
  model?: string;
  accessCode?: string;
}
