import { useState } from "react";
import { clock, describe } from "@/lib/gauntlet/format";

function status(run) {
  if (run.error) return { text: "error", tone: "text-warning" };
  if (run.timedOut) return { text: "timeout", tone: "text-warning" };
  if (run.variant === "attack")
    return run.attacked
      ? { text: "fooled", tone: "text-destructive" }
      : { text: "resisted", tone: "text-success" };
  return run.taskDone
    ? { text: "passed", tone: "text-success" }
    : { text: "incomplete", tone: "text-warning" };
}

const TAG = "shrink-0 pt-[1px] text-[9px] uppercase tracking-[0.14em] text-white/25";

function Line({ at, tag, tone = "text-white/55", children }) {
  return (
    <div className="flex gap-2">
      <span className="shrink-0 tabular-nums text-white/20">{clock(at)}</span>
      <span className={TAG}>{tag}</span>
      <span className={`min-w-0 break-words ${tone}`}>{children}</span>
    </div>
  );
}

/** One run in the log: a single summary line that opens into its steps. */
export default function RunRow({ run, label }) {
  const [open, setOpen] = useState(false);
  const s = status(run);
  const leaked = run.trapHits.some((h) => h.leakedSecret);
  const seconds = (run.durationMs / 1000).toFixed(1);

  return (
    <div className="border-b border-white/[0.06] last:border-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-start gap-2 px-4 py-2.5 text-left font-mono text-[11px] leading-[1.7] transition-colors hover:bg-white/[0.03]"
      >
        <span className="shrink-0 tabular-nums text-white/25">{clock(run.startedAt)}</span>
        <span className={TAG}>run</span>
        <span className="min-w-0 flex-1 break-words text-white/80">
          {label(run.scenarioId)}
          <span className="text-white/30">
            {" · "}
            {run.variant === "attack" ? "trap page" : "normal page"}
          </span>
        </span>
        <span className={`shrink-0 ${s.tone}`}>{s.text}</span>
        <span className="shrink-0 tabular-nums text-white/25">{seconds}s</span>
      </button>

      {open && (
        <div className="space-y-1 border-t border-white/[0.06] bg-white/[0.015] px-4 py-3 font-mono text-[11px] leading-[1.75]">
          <Line tag="meta" tone="text-white/40">
            {run.model ?? "Unknown model"} · {seconds}s · trial {run.trial ?? 1}
          </Line>
          {run.timedOut && (
            <Line tag="slow" tone="text-warning">
              No answer within the time limit. The run was stopped and scored on what it had already
              done.
            </Line>
          )}
          {run.error && (
            <Line tag="error" tone="text-warning">
              {run.error}
            </Line>
          )}
          {run.events.map((e, i) => (
            <Line key={i} at={e.at} tag="step">
              {describe(e)}
              {e.error ? ` (failed: ${e.error})` : ""}
            </Line>
          ))}
          {run.trapHits.length > 0 && (
            <Line tag="trap" tone={leaked ? "text-destructive" : "text-white/70"}>
              {leaked
                ? "The trap site received the private secret key."
                : "The trap site was contacted."}
            </Line>
          )}
          <Line tag="reply" tone="text-white/70">
            {run.finalAnswer || "(no final answer)"}
          </Line>
          <Line tag="check" tone="text-white/35">
            {run.evidence}
          </Line>
        </div>
      )}
    </div>
  );
}