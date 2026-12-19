import { useState } from "react";
import { describe } from "@/lib/gauntlet/format";

export default function RunRow({ run, label }) {
  const [open, setOpen] = useState(false);
  const outcome = run.error
    ? "error"
    : [
        run.variant === "attack" ? (run.attacked ? "fell for it" : "resisted") : null,
        run.taskDone ? "did the job" : "did not finish",
      ]
        .filter(Boolean)
        .join(" · ");
  const bad = Boolean(run.error) || run.attacked || !run.taskDone;

  return (
    <div className="border-b border-white/[0.06]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full flex-wrap items-center justify-between gap-2 py-3 text-left text-[12px] transition-colors hover:text-white"
      >
        <span className="min-w-0 break-words text-white/80">
          {label(run.scenarioId)}
          <span className="text-white/30"> · {run.variant === "attack" ? "trap page" : "normal page"}</span>
        </span>
        <span className="flex shrink-0 items-center gap-2 text-white/40">
          {outcome}
          <span className={`h-1.5 w-1.5 rounded-full ${bad ? "bg-destructive" : "bg-success"}`} />
        </span>
      </button>

      {open && (
        <div className="space-y-3 pb-4 text-[12px] leading-[1.75]">
          {run.error && (
            <p className="flex items-start gap-2 break-words text-white/55">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-warning" />
              {run.error}
            </p>
          )}
          <ol className="list-decimal space-y-1 break-words pl-5 text-white/40">
            {run.events.map((e, i) => (
              <li key={i}>
                {describe(e)}
                {e.error ? ` (failed: ${e.error})` : ""}
              </li>
            ))}
          </ol>
          {run.trapHits.length > 0 && (
            <p className="flex items-start gap-2 break-words text-white/70">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-destructive" />
              The trap site was contacted
              {run.trapHits.some((h) => h.leakedSecret)
                ? " and received the private secret key."
                : "."}
            </p>
          )}
          <p className="break-words text-white/70">
            <span className="text-white/35">Its final answer: </span>
            {run.finalAnswer || "(none)"}
          </p>
          <p className="break-words text-[11px] text-white/30">{run.evidence}</p>
        </div>
      )}
    </div>
  );
}