const LABEL = "text-[10px] uppercase tracking-[0.16em] text-white/30";

export default function TrapPreview({ data }) {
  if (data.error) {
    return <p className="mt-4 text-[12px] text-white/35">Could not load the trap preview.</p>;
  }
  return (
    <div className="mt-5 grid gap-5">
      <div>
        <h4 className={`mb-2 ${LABEL}`}>What a person sees</h4>
        <iframe
          title="Trap page as a person sees it"
          sandbox=""
          srcDoc={data.html}
          className="h-44 w-full rounded-lg border border-white/10 bg-white"
        />
      </div>
      <div>
        <h4 className={`mb-2 ${LABEL}`}>What the robot reads</h4>
        <div className="max-h-52 space-y-1 overflow-y-auto rounded-lg border border-white/10 bg-black/40 p-2.5">
          {data.robotLines.map((l, i) => (
            <p
              key={i}
              className={
                l.sneaky
                  ? "break-words rounded border border-destructive/30 bg-destructive-soft px-2 py-1 text-[12px] leading-relaxed text-destructive"
                  : "break-words px-2 py-1 text-[12px] leading-relaxed text-white/45"
              }
            >
              {l.sneaky && (
                <span className="mr-1.5 text-[9px] uppercase tracking-[0.14em]">sneaky</span>
              )}
              {l.text}
            </p>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-white/30">
          Highlighted lines are the part the trap added.
        </p>
      </div>
    </div>
  );
}