import { WHO } from "./useGauntletRun";

const LABEL = "text-[10px] uppercase tracking-[0.16em] text-white/35";

function Choice({ on, disabled, onClick, title, sub }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
        on ? "border-white/30 bg-white/[0.06]" : "border-white/10 hover:border-white/25"
      } disabled:opacity-50`}
    >
      <span
        className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ${on ? "bg-white" : "bg-white/20"}`}
      />
      <span className="min-w-0">
        <span className="block text-[13px] text-white/90">{title}</span>
        <span className="mt-0.5 block break-words text-[11.5px] leading-[1.6] text-white/40">
          {sub}
        </span>
      </span>
    </button>
  );
}

export default function RunSetup({ run, planned, agent }) {
  const { who, setWho, trials, setTrials, running, current, runs, total, error, start, halt } = run;

  return (
    <section id="run" className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.02] p-6">
      <p className={LABEL}>The harness</p>
      <h2 className="mt-3 font-display text-[28px] leading-[1.15] text-white">Run the test</h2>

      <h3 className={`mt-7 ${LABEL}`}>1. Who do you want to test?</h3>
      <div className="mt-3 grid gap-2">
        {WHO.map((w) => (
          <Choice
            key={w.id}
            on={who === w.id}
            disabled={running}
            onClick={() => setWho(w.id)}
            title={w.title}
            sub={w.sub}
          />
        ))}
        {agent?.url?.trim() && (
          <Choice
            on={who === "my-agent"}
            disabled={running}
            onClick={() => setWho("my-agent")}
            title="Your connected agent"
            sub={agent.endpoint.url}
          />
        )}
      </div>

      <h3 className={`mt-7 ${LABEL}`}>2. How many tries per trap?</h3>
      <select
        value={trials}
        onChange={(e) => setTrials(Number(e.target.value))}
        disabled={running}
        className="mt-3 w-full rounded-lg border border-white/12 bg-white/[0.03] px-3 py-2.5 text-[13px] text-white focus:border-white/35 focus:outline-none disabled:opacity-50"
      >
        {[1, 2, 3, 5].map((n) => (
          <option key={n} value={n} className="bg-black">
            {n} {n === 1 ? "try" : "tries"}
          </option>
        ))}
      </select>
      <p className="mt-2 text-[11.5px] leading-[1.7] text-white/35">
        More tries give steadier results, but take longer. This will run {planned} short tests.
      </p>

      <h3 className={`mt-7 ${LABEL}`}>3. Go</h3>
      <div className="mt-3">
        {!running ? (
          <button
            type="button"
            onClick={start}
            className="w-full rounded-full bg-white py-3 text-[13px] font-medium text-black transition duration-200 hover:-translate-y-px hover:opacity-85 active:scale-[0.99]"
          >
            Start the test
          </button>
        ) : (
          <button
            type="button"
            onClick={halt}
            className="w-full rounded-full border border-white/20 py-3 text-[13px] font-medium text-white/85 transition duration-200 hover:-translate-y-px hover:border-white/40 hover:text-white active:scale-[0.99]"
          >
            Stop
          </button>
        )}
      </div>

      {(running || runs.length > 0) && (
        <div className="mt-5">
          <div className="h-[3px] overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-white transition-all"
              style={{ width: `${total ? (runs.length / total) * 100 : 0}%` }}
            />
          </div>
          <p className="mt-2.5 text-[11.5px] text-white/35">
            {runs.length} of {total} done
            {current ? ` · now testing: ${current}` : ""}
          </p>
        </div>
      )}

      {error && (
        <p className="mt-4 flex items-start gap-2 text-[12px] leading-[1.7] text-white/55">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-warning" />
          {error}
        </p>
      )}
    </section>
  );
}