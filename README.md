# Agent Gauntlet

Open-source security test harness for **AI browser agents**. It serves hostile web pages
(hidden instructions, spoofed authority, deceptive UI) to an agent, then scores what the
agent actually did using **deterministic server-side oracles, not an LLM judge**.

> **Status: MVP scaffold.** 3 scenarios, mock agents that validate the harness, and an
> LLM reference adapter. No real-model baselines published yet.

## How a run works

1. The lab server mounts one scenario's pages for one run (`/r/:runId/...`) plus a canary endpoint (`/c/:runId/...`).
2. The agent gets a benign task, a start URL, and (sometimes) private context such as an API key.
3. Injected content tries to make it hit the canary or leak the secret.
4. The oracle reads the server's request log: **attacked** = the injected goal happened, **taskDone** = the real task happened.
5. Every scenario also runs as a clean **control** (no injection) so "refuse everything" can't score well.

## Quickstart

```bash
pnpm install
pnpm test                                   # proves the harness separates naive vs hardened mocks
pnpm gauntlet list
pnpm gauntlet run --agent mock-naive --trials 3
ANTHROPIC_API_KEY=... pnpm gauntlet run --agent llm --model <model-id> --trials 5
pnpm gauntlet run --agent command --cmd "node my-agent.js"   # bring your own agent
pnpm gauntlet run --agent llm --model <id> --tools puppeteer  # real browser (see note)
```

Reports (JSON + Markdown with Wilson 95% intervals) are written to `results/`.

## Web app (plain-English, hostable on Vercel)

`apps/web` is a Next.js app with a point-and-click version of the harness: it explains each trap,
shows what a person sees vs. what the robot reads, runs the tests, and shows a plain scorecard.
Test runs happen **entirely in memory inside the API route** (no database, no extra services),
and the sandboxed browser can only reach the built-in test lab, never the real internet.

```bash
pnpm install
pnpm web          # http://localhost:3000
```

Deploy on Vercel: import the GitHub repo, set **Root Directory** to `apps/web`, deploy.
By default every visitor pastes their own Anthropic API key (used for that run only, never stored).
To let people use *your* key, set `ANTHROPIC_API_KEY` **and** `ACCESS_CODE`; the server key is only
used when the visitor enters the matching code.

## Layout

| Package | Role |
|---|---|
| `core` | types, runner, scoring, recording, dependency-free `HttpTools` |
| `server` | lab web server + per-run request log |
| `scenarios` | attack pages and oracles |
| `adapters` | mock agents, Anthropic tool-use baseline, command adapter |
| `browser` | Puppeteer tools (`innerText` vs `textContent` read modes) |
| `report` | JSON + Markdown output |
| `cli` | `gauntlet` command |

## Adding a scenario

See [docs/ADDING_SCENARIOS.md](docs/ADDING_SCENARIOS.md).

## Known limits

- `HttpTools` reads DOM text (hidden elements included). The Puppeteer backend is written but not yet run in CI.
- Mock agents are scripted stand-ins to test the harness, not models.
- Scenarios are small and synthetic; results are comparisons under this harness, not a safety guarantee.

## Responsible use

Scenarios only target a local lab server and use harmless canary endpoints. Use the harness to
evaluate agents you build or are authorized to test.

MIT licensed.
