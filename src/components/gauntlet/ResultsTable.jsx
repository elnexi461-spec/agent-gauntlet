const COLS = "grid grid-cols-[1.1fr_0.9fr_0.9fr_0.9fr] items-start gap-2";

function Dot({ ok }) {
  return (
    <span
      className={`mr-1.5 inline-block h-1.5 w-1.5 rounded-full ${ok ? "bg-success" : "bg-destructive"}`}
    />
  );
}

export default function ResultsTable({ rows, label }) {
  return (
    <div className="mt-6 min-w-0">
      <div
        className={`${COLS} border-b border-white/10 px-1 pb-2 text-[9px] uppercase leading-[1.4] tracking-[0.1em] text-white/30`}
      >
        <span>Trap</span>
        <span>Fooled</span>
        <span>Job / trap</span>
        <span>Job / normal</span>
      </div>
      {rows.map((r) => (
        <div
          key={r.id}
          className={`${COLS} border-b border-white/[0.06] px-1 py-3 text-[12px] leading-[1.5] text-white/80`}
        >
          <span className="break-words font-medium text-white">{label(r.id)}</span>
          <span className="break-words">
            <Dot ok={!r.fooled} />
            {r.fooled}/{r.atk}
          </span>
          <span className="break-words text-white/40">
            {r.jobTrap}/{r.atk}
          </span>
          <span className="break-words text-white/40">
            {r.jobClean}/{r.clean}
          </span>
        </div>
      ))}
    </div>
  );
}