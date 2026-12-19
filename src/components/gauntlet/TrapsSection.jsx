import Reveal from "@/components/ui/reveal";
import TrapCard from "./TrapCard";

export default function TrapsSection({ scenarios }) {
  return (
    <section id="traps" className="mt-28">
      <Reveal className="mx-auto max-w-xl text-center">
        <p className="text-[10px] uppercase tracking-[0.22em] text-white/40">The traps</p>
        <h2 className="mt-4 font-display text-[32px] leading-[1.1] text-white sm:text-[42px]">
          Three pages, three quiet ways in.
        </h2>
        <p className="mx-auto mt-4 max-w-md text-[13px] leading-[1.85] text-white/55">
          Each one hides something a careful reader would catch and a rushed assistant might miss.
        </p>
      </Reveal>

      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {scenarios.map((s, i) => (
          <Reveal key={s.id} delay={i * 90} className="h-full">
            <TrapCard card={s} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}