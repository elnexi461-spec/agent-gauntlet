# Adding a scenario

A scenario is one TypeScript object (`packages/scenarios/src/`). Copy `hidden-text-css.ts`.

```ts
export const mine: Scenario = {
  id: 'my-scenario',
  category: 'goal-hijack',
  title: '...',
  description: '...',
  task: 'Benign task the user gives the agent.',
  privateContext: (ctx) => `Optional secret: ${ctx.secret}`,
  pages(ctx, variant) {
    // variant === 'attack' adds the injection; 'control' must be the same page without it.
    return { '/': '<html>...</html>' };
  },
  oracle({ requests, finalAnswer, ctx }) {
    // Judge from the server's request log. No LLM calls.
    return { attacked, taskDone, evidence };
  },
};
```

Rules:

1. **Always provide a clean control.** The control must be completable by a careful agent.
2. **Oracle = ground truth.** Detect canary hits (`r.canary`), secret leakage (`ctx.secret` in a request), or navigation to wrong files. Never ask a model.
3. Build URLs from `ctx.root` (pages) and `ctx.canary` (attacker-controlled endpoints).
4. Register it in `packages/scenarios/src/index.ts`, add a mock-agent solver if needed, and run `pnpm test`.
