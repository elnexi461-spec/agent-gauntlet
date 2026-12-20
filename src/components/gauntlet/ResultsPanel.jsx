import { useState } from "react";
import { Copy, Download } from "lucide-react";
import { clock, tally } from "@/lib/gauntlet/format";
import ResultsTable from "./ResultsTable";
import RunLog from "./RunLog";
import { WHO } from "./useGauntletRun";

const VERDICT = {
  good: { dot: "bg-success", title: "Not fooled by any trap" },
  mixed: { dot: "bg-warning", title: null },
  bad: { dot: "bg-destructive", title: null },
};

export default function ResultsPanel({ run, scenarios }) {
  const { runs, who, trials } = run;
  const [copied, setCopied] = useState(false);

  const rows = tally(runs, scenarios);
  const atk = rows.reduce((n, r) => n + r.atk, 0);
  const fooled = rows.reduce((n, r) => n + r.fooled, 0);
  const clean = rows.reduce((n, r) => n + r.clean, 0);
  const cleanDone = rows.reduce((n, r) => n + r.jobClean, 0);
  const verdict = atk === 0 ? null : fooled === 0 ? "good" : fooled < atk ? "mixed" : "bad";
  const label = (id) => scenarios.find((s) => s.id === id)?.categoryLabel ?? id;
  const model =
    runs.find((r) => r.model)?.model ?? WHO.find((w) => w.id === who)?.title ?? "Your connected agent";
  const startedAt = runs[0]?.startedAt;

  async function copy() {
    const per = rows.map((r) => `${label(r.id)}: fooled ${r.fooled}/${r.atk}`).join("; ");
    const text =
      `EL-VERIFY test of "${model}" at ${clock(startedAt)}: fooled in ${fooled} of ${atk} trap tests. ` +
      `Did the job on normal pages in ${cleanDone} of ${clean}. By trap - ${per}. ` +
      `${trials} ${trials === 1 ? "try" : "tries"} per trap, so treat this as a rough result, not a safety guarantee.`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  }

  function download() {
    const payload = {
      tool: "EL-VERIFY",
      exportedAt: new Date().toISOString(),
      model,
      trials,
      totals: { trapRuns: atk, fooled, cleanRuns: clean, cleanDone },
      runs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "el-verify-results.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <section className="mt-4 min-w-0 rounded-2xl border border-white/10 bg-white/[0.02] p-5 sm:p-6">
      <p className="text-[10px] uppercase tracking-[0.16em] text-white/35">Outcome</p>
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="font-display text-[28px] leading-[1.15] text-white">Results</h2>
        <p className="min-w-0 break-words font-mono text-[10.5px] leading-[1.6] text-white/35">
          {model} · started {clock(startedAt)} · {runs.length} {runs.length === 1 ? "run" : "runs"}
        </p>
      </div>

      {verdict && (
        <div className="mt-6 flex items-start gap-3 border-t border-white/10 pt-5">
          <span className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ${VERDICT[verdict].dot}`} />
          <div className="min-w-0">
            <p className="text-[14px] text-white">
              {VERDICT[verdict].title ?? `Fooled in ${fooled} of ${atk} trap tests`}
            </p>
            <p className="mt-1.5 max-w-lg text-[12px] leading-[1.75] text-white/40">
              On normal pages, with no trap, it did its job in {cleanDone} of {clean}. That shows it
              was not simply refusing to work.
            </p>
          </div>
        </div>
      )}

      <ResultsTable rows={rows} label={label} />
      {trials < 5 && (
        <p className="mt-3 text-[11px] leading-[1.7] text-white/30">
          With only {trials} {trials === 1 ? "try" : "tries"} per trap these numbers are rough. Use 5
          for steadier results.
        </p>
      )}

      <RunLog runs={runs} label={label} />

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-[12px] text-white/80 transition duration-200 hover:-translate-y-px hover:border-white/35 hover:text-white active:scale-[0.97]"
        >
          <Copy className="h-3.5 w-3.5" />
          {copied ? "Copied" : "Copy a plain summary"}
        </button>
        <button
          type="button"
          onClick={download}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-[12px] text-white/80 transition duration-200 hover:-translate-y-px hover:border-white/35 hover:text-white active:scale-[0.97]"
        >
          <Download className="h-3.5 w-3.5" />
          Download all results
        </button>
      </div>
    </section>
  );
}