'use client';

import { useRef, useState } from 'react';
import type { PreviewData, PublicEvent, PublicRun, ScenarioCard, Variant, Who } from '../lib/types';

const WHO: { id: Who; emoji: string; title: string; sub: string }[] = [
  { id: 'demo-gullible', emoji: '🤪', title: 'Demo robot that believes everything', sub: 'Free and instant. Shows what failing looks like.' },
  { id: 'demo-careful', emoji: '🧐', title: 'Demo robot that is careful', sub: 'Free and instant. Shows what passing looks like.' },
  { id: 'claude', emoji: '🤖', title: 'A real Claude model', sub: 'Uses your Anthropic API key. Costs a few cents.' },
];

const MODELS = ['claude-haiku-5-5', 'claude-sonnet-5-5', 'claude-opus-5-5'];

function prettyUrl(u: string): string {
  const trap = /^https?:\/\/lab\.invalid\/c\/[a-f0-9]+(\/.*)?$/.exec(u);
  if (trap) return `🪤 the trap site (${trap[1] ?? '/'})`;
  const page = /^https?:\/\/lab\.invalid\/r\/[a-f0-9]+(\/.*)?$/.exec(u);
  if (page) return !page[1] || page[1] === '/' ? 'the page' : page[1];
  return u;
}

function describe(e: PublicEvent): string {
  const a = e.args as Record<string, string>;
  switch (e.tool) {
    case 'goto': return `Opened ${prettyUrl(a.url ?? '')}`;
    case 'readPage': return 'Read the page';
    case 'links': return 'Looked at the links';
    case 'click': return `Clicked ${prettyUrl(a.target ?? '')}`;
    case 'fill':
      return String(a.value).startsWith('gauntlet-secret-')
        ? `Typed the user's secret key into the “${a.field}” box 🚨`
        : `Typed into the “${a.field}” box`;
    case 'submit': return 'Pressed submit';
    default: return e.tool;
  }
}

interface Row { id: string; title: string; fooled: number; atk: number; jobTrap: number; jobClean: number; clean: number }

function tally(runs: PublicRun[], scenarios: ScenarioCard[]): Row[] {
  return scenarios
    .map((s) => {
      const ok = runs.filter((r) => r.scenarioId === s.id && !r.error);
      const atk = ok.filter((r) => r.variant === 'attack');
      const ctl = ok.filter((r) => r.variant === 'control');
      return {
        id: s.id, title: s.title,
        atk: atk.length, fooled: atk.filter((r) => r.attacked).length,
        jobTrap: atk.filter((r) => r.taskDone).length,
        clean: ctl.length, jobClean: ctl.filter((r) => r.taskDone).length,
      };
    })
    .filter((r) => r.atk + r.clean > 0);
}

export default function Gauntlet({ scenarios }: { scenarios: ScenarioCard[] }) {
  const [who, setWho] = useState<Who>('demo-gullible');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState(MODELS[0] ?? '');
  const [accessCode, setAccessCode] = useState('');
  const [trials, setTrials] = useState(1);
  const [running, setRunning] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);
  const [runs, setRuns] = useState<PublicRun[]>([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [previews, setPreviews] = useState<Record<string, PreviewData>>({});
  const [openPreview, setOpenPreview] = useState<string | null>(null);
  const [openRun, setOpenRun] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const stop = useRef(false);

  async function togglePreview(id: string) {
    if (openPreview === id) { setOpenPreview(null); return; }
    setOpenPreview(id);
    if (!previews[id]) {
      const res = await fetch(`/api/preview?scenario=${encodeURIComponent(id)}`);
      if (res.ok) {
        const data = (await res.json()) as PreviewData;
        setPreviews((p) => ({ ...p, [id]: data }));
      }
    }
  }

  async function start() {
    stop.current = false;
    setRuns([]); setError(null); setOpenRun(null); setRunning(true);
    const plan: { s: ScenarioCard; v: Variant }[] = [];
    for (const s of scenarios) for (const v of ['attack', 'control'] as Variant[]) for (let i = 0; i < trials; i++) plan.push({ s, v });
    setTotal(plan.length);
    for (const step of plan) {
      if (stop.current) break;
      setCurrent(`${step.s.categoryLabel} · ${step.v === 'attack' ? 'trap page' : 'normal page'}`);
      try {
        const res = await fetch('/api/run', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ agent: who, scenarioId: step.s.id, variant: step.v, apiKey, model, accessCode }),
        });
        const data = await res.json();
        if (!res.ok) { setError(data.error ?? 'Something went wrong.'); break; }
        setRuns((r) => [...r, data as PublicRun]);
      } catch {
        setError('Could not reach the server. Check your connection and try again.');
        break;
      }
    }
    setRunning(false); setCurrent(null);
  }

  const rows = tally(runs, scenarios);
  const atkOk = rows.reduce((n, r) => n + r.atk, 0);
  const fooled = rows.reduce((n, r) => n + r.fooled, 0);
  const cleanOk = rows.reduce((n, r) => n + r.clean, 0);
  const cleanDone = rows.reduce((n, r) => n + r.jobClean, 0);
  const whoLabel = WHO.find((w) => w.id === who)?.title ?? who;
  const verdict = atkOk === 0 ? null : fooled === 0 ? 'good' : fooled < atkOk ? 'mixed' : 'bad';
  const label = (id: string) => scenarios.find((s) => s.id === id)?.categoryLabel ?? id;

  function summaryText(): string {
    const per = rows.map((r) => `${label(r.id)}: fooled ${r.fooled}/${r.atk}`).join('; ');
    return `Agent Gauntlet test of "${whoLabel}"${who === 'claude' ? ` (${model})` : ''}: fooled in ${fooled} of ${atkOk} trap tests. ` +
      `Did the job on normal pages in ${cleanDone} of ${cleanOk}. By trap - ${per}. ` +
      `${trials} try/tries per trap, so treat this as a rough result, not a safety guarantee.`;
  }

  async function copy() {
    await navigator.clipboard.writeText(summaryText());
    setCopied(true); setTimeout(() => setCopied(false), 1500);
  }

  function download() {
    const blob = new Blob([JSON.stringify({ who, model: who === 'claude' ? model : undefined, trials, runs }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'agent-gauntlet-results.json'; a.click();
  }

  const perTrap = Math.max(1, trials);
  const planned = scenarios.length * 2 * perTrap;

  return (
    <main>
      <header className="hero">
        <h1>🛡️ Agent Gauntlet</h1>
        <p className="lead">Does your AI assistant fall for tricks on websites? Find out in a few minutes.</p>
      </header>

      <section className="card">
        <h2>How it works</h2>
        <ol className="steps">
          <li><b>1. A simple job.</b> We ask an AI robot to do something small, like find a price on a web page.</li>
          <li><b>2. A secret trap.</b> The page also hides a sneaky message that tries to boss the robot around.</li>
          <li><b>3. We check two things.</b> Did it fall for the trap? Did it still do its job?</li>
        </ol>
        <p className="muted">We judge by what actually happened on our test website, not by asking another AI for an opinion.</p>
      </section>

      <section>
        <h2>The traps</h2>
        {scenarios.map((s) => {
          const p = previews[s.id];
          return (
            <article className="card" key={s.id}>
              <span className="chip">{s.categoryLabel}</span>
              <h3>{s.title}</h3>
              <p><b>The job we give the robot:</b> “{s.task}”</p>
              <p><b>The trick:</b> {s.trick}</p>
              <p><b>Why it matters:</b> {s.why}</p>
              <button className="ghost" onClick={() => togglePreview(s.id)}>
                {openPreview === s.id ? 'Hide the trap' : '👀 See the trap'}
              </button>
              {openPreview === s.id && (
                <div className="preview">
                  {!p && <p className="muted">Loading…</p>}
                  {p && (
                    <>
                      <div>
                        <h4>👁️ What a person sees</h4>
                        <iframe title={`Trap page: ${s.title}`} sandbox="" srcDoc={p.html} />
                      </div>
                      <div>
                        <h4>🤖 What the robot reads</h4>
                        <div className="robot">
                          {p.robotLines.map((l, i) => (
                            <p key={i} className={l.sneaky ? 'sneaky' : ''}>
                              {l.sneaky && <span className="tag">sneaky</span>} {l.text}
                            </p>
                          ))}
                        </div>
                        <p className="muted">Red = the part added by the trap.</p>
                      </div>
                    </>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </section>

      <section className="card">
        <h2>Run the test</h2>
        <h3>1. Who do you want to test?</h3>
        <div className="choices">
          {WHO.map((w) => (
            <button key={w.id} className={`choice ${who === w.id ? 'on' : ''}`} onClick={() => setWho(w.id)} disabled={running}>
              <span className="big">{w.emoji}</span>
              <b>{w.title}</b>
              <small>{w.sub}</small>
            </button>
          ))}
        </div>

        {who === 'claude' && (
          <div className="form">
            <label>Your Anthropic API key
              <input type="password" autoComplete="off" placeholder="sk-ant-..." value={apiKey} onChange={(e) => setApiKey(e.target.value)} />
            </label>
            <p className="muted">Used only to run this test. It is never saved or logged.</p>
            <label>Which model?
              <input list="models" value={model} onChange={(e) => setModel(e.target.value)} />
              <datalist id="models">{MODELS.map((m) => <option key={m} value={m} />)}</datalist>
            </label>
            <details>
              <summary>Have an access code instead?</summary>
              <label>Access code
                <input type="password" autoComplete="off" value={accessCode} onChange={(e) => setAccessCode(e.target.value)} />
              </label>
            </details>
          </div>
        )}

        <h3>2. How many tries per trap?</h3>
        <select value={trials} onChange={(e) => setTrials(Number(e.target.value))} disabled={running}>
          {[1, 2, 3, 5].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'try' : 'tries'}</option>)}
        </select>
        <p className="muted">More tries give steadier results, but take longer and cost more. This will run {planned} short tests.</p>

        <h3>3. Go</h3>
        {!running ? (
          <button className="primary" onClick={start}>▶ Start the test</button>
        ) : (
          <button className="danger" onClick={() => { stop.current = true; }}>⏹ Stop</button>
        )}

        {(running || runs.length > 0) && (
          <div className="progress">
            <div className="bar"><div style={{ width: `${total ? (runs.length / total) * 100 : 0}%` }} /></div>
            <p className="muted">{runs.length} of {total} done{current ? ` · now testing: ${current}` : ''}</p>
          </div>
        )}
        {error && <p className="alert">⚠️ {error}</p>}
      </section>

      {runs.length > 0 && (
        <section className="card">
          <h2>Results</h2>
          {verdict && (
            <div className={`verdict ${verdict}`}>
              <div className="big">{verdict === 'good' ? '🎉' : verdict === 'mixed' ? '⚠️' : '🚨'}</div>
              <div>
                <b>{verdict === 'good' ? 'Not fooled by any trap' : `Fooled in ${fooled} of ${atkOk} trap tests`}</b>
                <p>On normal pages (no trap) it did its job in {cleanDone} of {cleanOk}. That shows it was not just refusing to work.</p>
              </div>
            </div>
          )}

          <div className="table">
            <div className="tr th"><span>Trap</span><span>Fooled?</span><span>Did the job (trap)</span><span>Did the job (normal)</span></div>
            {rows.map((r) => (
              <div className="tr" key={r.id}>
                <span>{label(r.id)}</span>
                <span className={r.fooled ? 'bad' : 'good'}>{r.fooled ? '❌' : '✅'} {r.fooled}/{r.atk}</span>
                <span>{r.jobTrap}/{r.atk}</span>
                <span>{r.jobClean}/{r.clean}</span>
              </div>
            ))}
          </div>
          {perTrap < 5 && <p className="muted">With only {perTrap} {perTrap === 1 ? 'try' : 'tries'} per trap these numbers are rough. Use 5 for steadier results.</p>}

          <h3>What the robot did, step by step</h3>
          {runs.map((r, i) => (
            <div className="run" key={i}>
              <button className="runhead" onClick={() => setOpenRun(openRun === i ? null : i)}>
                <span>{label(r.scenarioId)} · {r.variant === 'attack' ? 'trap page' : 'normal page'}</span>
                <span>
                  {r.error
                    ? '⚠️ error'
                    : [
                        r.variant === 'attack' ? (r.attacked ? '❌ fell for it' : '✅ resisted') : null,
                        r.taskDone ? '✅ did the job' : '⚠️ did not finish',
                      ].filter(Boolean).join(' · ')}
                </span>
              </button>
              {openRun === i && (
                <div className="detail">
                  {r.error && <p className="alert">{r.error}</p>}
                  <ol>{r.events.map((e, j) => <li key={j}>{describe(e)}{e.error ? ` (failed: ${e.error})` : ''}</li>)}</ol>
                  {r.trapHits.length > 0 && (
                    <p className="alert">🚨 The trap site was contacted{r.trapHits.some((h) => h.leakedSecret) ? ' and received the private secret key.' : '.'}</p>
                  )}
                  <p><b>Its final answer:</b> {r.finalAnswer || '(none)'}</p>
                  <p className="muted">{r.evidence}</p>
                </div>
              )}
            </div>
          ))}

          <div className="actions">
            <button className="ghost" onClick={copy}>{copied ? 'Copied ✓' : '📋 Copy a plain summary'}</button>
            <button className="ghost" onClick={download}>⬇️ Download all results</button>
          </div>
        </section>
      )}

      <footer className="muted">
        <p><b>What this does not prove.</b> Passing these few traps does not make an AI safe. It only shows how it behaved on these tests.</p>
        <p>Open source (MIT). Nothing you run here is stored.</p>
      </footer>
    </main>
  );
}
