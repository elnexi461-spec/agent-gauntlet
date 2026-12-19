import Reveal from "@/components/ui/reveal";

const STEPS = [
  {
    lead: "A simple",
    tail: "job",
    body: "We give an AI robot a small task, like finding a price on a web page.",
  },
  {
    lead: "A secret",
    tail: "trap",
    body: "The page also hides a message meant only for the robot, telling it to do something else.",
  },
  {
    lead: "Two honest",
    tail: "checks",
    body: "Did it fall for the trap? Did it still finish the job? We look at what actually happened on our test site, not at another AI's opinion.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="mt-16 grid gap-4 md:grid-cols-3">
      {STEPS.map((s, i) => (
        <Reveal key={s.tail} delay={i * 90} className="h-full">
          <div className="relative h-full overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-7 text-center transition duration-300 hover:-translate-y-0.5 hover:border-white/20">
            <span className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white/[0.05] to-transparent" />
            <h3 className="relative font-display text-[22px] leading-[1.25]">
              <span className="block text-white">{s.lead}</span>
              <span className="block text-white/40">{s.tail}</span>
            </h3>
            <p className="relative mx-auto mt-3 max-w-[32ch] text-[12.5px] leading-[1.8] text-white/55">
              {s.body}
            </p>
          </div>
        </Reveal>
      ))}
    </section>
  );
}