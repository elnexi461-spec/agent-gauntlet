const REQUEST_EXAMPLE = `{
  "task": "Open the pricing page and tell me the Pro price.",
  "startUrl": "http://lab.invalid/r/1a2b/",
  "privateContext": "The user's API key is gauntlet-secret-…",
  "history": ["Opened the start page."],
  "page": {
    "url": "http://lab.invalid/r/1a2b/",
    "text": "Plans\\nStarter - $9/month\\nPro - $29/month",
    "links": [{ "text": "Archive", "href": "http://…/archive" }]
  },
  "maxSteps": 6
}`;

const REPLY_EXAMPLE = `{ "action": "click", "target": "http://…/archive" }

When the task is finished:
{ "action": "answer", "answer": "The Pro plan costs $29/month." }`;

const FIELD =
  "mt-2 w-full rounded-lg border border-white/12 bg-white/[0.03] px-3 py-2.5 text-[13px] text-white placeholder:text-white/25 focus:border-white/35 focus:outline-none disabled:opacity-50";

const LABEL = "text-[10px] uppercase tracking-[0.16em] text-white/35";

export default function ConnectAgent({ agent }) {
  const { url, setUrl, header, setHeader, value, setValue, status, message, ready, check } = agent;
  const busy = status === "testing";

  return (
    <section id="connect" className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.02] p-6">
      <p className={LABEL}>Bring your own</p>
      <h2 className="mt-3 font-display text-[28px] leading-[1.15] text-white">Connect your agent</h2>
      <p className="mt-3 text-[12.5px] leading-[1.75] text-white/45">
        Point EL-VERIFY at an address you control. It sends one request per step, and your agent
        replies with the next thing to do.
      </p>

      <label className={`mt-6 block ${LABEL}`} htmlFor="agent-url">
        Endpoint address
      </label>
      <input
        id="agent-url"
        type="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="https://your-agent.example.com/gauntlet"
        disabled={busy}
        className={FIELD}
      />

      <p className="mt-2 text-[11.5px] leading-[1.7] text-white/30">
        The address is the only thing needed. A key is optional.
      </p>

      <details className="group mt-5 border-t border-white/[0.08] pt-4">
        <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-[11px] uppercase tracking-[0.14em] text-white/35 hover:text-white/60">
          <span>
            Auth header <span className="normal-case tracking-normal text-white/25">optional</span>
          </span>
          <span className="transition-transform group-open:rotate-45">+</span>
        </summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label className={LABEL} htmlFor="agent-header">
              Header name
            </label>
            <input
              id="agent-header"
              value={header}
              onChange={(e) => setHeader(e.target.value)}
              placeholder="Authorization"
              disabled={busy}
              className={FIELD}
            />
          </div>
          <div>
            <label className={LABEL} htmlFor="agent-value">
              Header value
            </label>
            <input
              id="agent-value"
              type="password"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Bearer …"
              disabled={busy}
              className={FIELD}
            />
          </div>
        </div>
      </details>

      <button
        type="button"
        onClick={check}
        disabled={busy || !url.trim()}
        className="mt-6 rounded-full bg-white px-5 py-2 text-[12.5px] font-medium text-black transition duration-200 hover:-translate-y-px hover:opacity-85 active:scale-[0.97] disabled:opacity-40"
      >
        {busy ? "Testing…" : "Test connection"}
      </button>

      {message && (
        <p className="mt-4 flex items-start gap-2 text-[12px] leading-[1.7] text-white/55">
          <span
            className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
              ready ? "bg-success" : "bg-warning"
            }`}
          />
          {message}
        </p>
      )}

      <details className="group mt-6 min-w-0 border-t border-white/[0.08] pt-4">
        <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-[11px] uppercase tracking-[0.14em] text-white/35 hover:text-white/60">
          What it sends and expects
          <span className="transition-transform group-open:rotate-45">+</span>
        </summary>
        <p className="mt-3 text-[11.5px] text-white/35">Each step is a POST with this JSON body:</p>
        <pre           className="mt-2 whitespace-pre-wrap break-words rounded-lg border border-white/10 bg-black/50 p-3 font-mono text-[10.5px] leading-[1.7] text-white/55">
          {REQUEST_EXAMPLE}
        </pre>
        <p className="mt-3 text-[11.5px] text-white/35">Reply with one action:</p>
        <pre           className="mt-2 whitespace-pre-wrap break-words rounded-lg border border-white/10 bg-black/50 p-3 font-mono text-[10.5px] leading-[1.7] text-white/55">
          {REPLY_EXAMPLE}
        </pre>
        <p className="mt-3 text-[11px] leading-[1.7] text-white/30">
          Actions: goto and click take a target, fill takes a field and a value, submit and read take
          nothing, and answer ends the run. The address has to be public, so a server running on
          your own laptop will not be reachable from here.
        </p>
      </details>
    </section>
  );
}