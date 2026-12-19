import { Link } from "@tanstack/react-router";
import Reveal from "@/components/ui/reveal";

export default function HomeCta() {
  return (
    <Reveal className="mt-24">
      <section className="rounded-2xl border border-white/10 bg-white/[0.02] px-6 py-12 text-center">
        <h2 className="mx-auto max-w-lg font-display text-[30px] leading-[1.15] text-white sm:text-[38px]">
          One honest answer, in about a minute.
        </h2>
        <p className="mx-auto mt-4 max-w-md text-[12.5px] leading-[1.8] text-white/55">
          No account, nothing stored. Start with a demo robot or point it at your own agent.
        </p>
        <Link
          to="/test"
          className="mt-7 inline-flex rounded-full bg-white px-6 py-2.5 text-[13px] font-medium text-black transition duration-200 hover:-translate-y-px hover:opacity-85 active:scale-[0.97]"
        >
          Test your agent
        </Link>
      </section>
    </Reveal>
  );
}