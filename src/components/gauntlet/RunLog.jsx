import { useEffect, useRef } from "react";
import { clock } from "@/lib/gauntlet/format";
import RunRow from "./RunRow";

/** The console: every run as a timestamped line, newest kept in view. */
export default function RunLog({ runs, label }) {
  const box = useRef(null);
  const model = runs.find((r) => r.model)?.model ?? "Unknown model";
  const started = runs[0]?.startedAt;

  useEffect(() => {
    const el = box.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [runs.length]);

  return (
    <div className="mt-6 min-w-0 overflow-hidden rounded-xl border border-white/10 bg-black/50">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
        <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-a" />
          Run log
        </span>
        <span className="min-w-0 break-words font-mono text-[10px] text-white/30">
          {model} · started {clock(started)} · {runs.length} {runs.length === 1 ? "run" : "runs"}
        </span>
      </div>
      <div ref={box} className="max-h-[380px] overflow-y-auto overscroll-contain">
        {runs.map((r, i) => (
          <RunRow key={`${r.scenarioId}-${r.variant}-${i}`} run={r} label={label} />
        ))}
      </div>
    </div>
  );
}