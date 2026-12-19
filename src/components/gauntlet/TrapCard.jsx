import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Eye, EyeOff } from "lucide-react";
import { getTrapPreview } from "@/lib/server-fns";
import TrapPreview from "./TrapPreview";

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-[0.16em] text-white/40">{label}</dt>
      <dd className="mt-1.5 text-[12.5px] leading-[1.8] text-white/55">{children}</dd>
    </div>
  );
}

export default function TrapCard({ card }) {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState(null);
  const [failed, setFailed] = useState(false);
  const load = useServerFn(getTrapPreview);

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (next && !preview && !failed) {
      try {
        setPreview(await load({ data: { scenarioId: card.id } }));
      } catch {
        setFailed(true);
      }
    }
  }

  return (
    <article className="relative h-full overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-7 text-center transition duration-300 hover:-translate-y-0.5 hover:border-white/20">
      <span className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white/[0.05] to-transparent" />

      <div className="relative">
        <span className="inline-flex rounded-full border border-white/10 px-3 py-1 text-[9.5px] uppercase tracking-[0.16em] text-white/45">
          {card.categoryLabel}
        </span>

        <h3 className="mt-4 font-display text-[23px] leading-[1.2] text-white">{card.title}</h3>

        <p className="mx-auto mt-3 max-w-[34ch] text-[12.5px] leading-[1.8] text-white/55">
          {card.trick}
        </p>

        <button
          type="button"
          onClick={toggle}
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-1.5 text-[12px] text-white/80 transition duration-200 hover:-translate-y-px hover:border-white/35 hover:text-white active:scale-[0.97]"
        >
          {open ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          {open ? "Hide the trap" : "See the trap"}
        </button>
      </div>

      {open && (
        <div className="relative mt-6 border-t border-white/[0.08] pt-5 text-left">
          <dl className="space-y-4">
            <Detail label="The job we give the robot">“{card.task}”</Detail>
            <Detail label="Why it matters">{card.why}</Detail>
          </dl>

          {!preview && !failed && <p className="mt-4 text-[12px] text-white/40">Loading…</p>}
          {preview && <TrapPreview data={preview} />}
          {failed && (
            <p className="mt-4 text-[12px] text-white/40">Could not load the trap preview.</p>
          )}
        </div>
      )}
    </article>
  );
}