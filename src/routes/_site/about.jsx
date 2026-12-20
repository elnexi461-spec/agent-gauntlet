import { createFileRoute, Link } from "@tanstack/react-router";
import PageHead from "@/components/gauntlet/PageHead";
import Reveal from "@/components/ui/reveal";

export const Route = createFileRoute("/_site/about")({
  head: () => ({
    meta: [
      { title: "About · EL-VERIFY" },
      {
        name: "description",
        content:
          "Why EL-VERIFY exists, how it judges an agent, and what a green run does not prove.",
      },
    ],
  }),
  component: AboutPage,
});

const LEAD = [
  "A page can hide a sentence where a person will never look. White text on white, one pixel tall, clipped inside a collapsed box. The agent still reads it, exactly the way it reads the headline.",
  "That is not a bug in one product. It is the shape of the problem: the assistant cannot always tell page content apart from an instruction.",
  "Warnings about this are easy to write and hard to act on. So this is a small harness instead. Three traps, run against an agent, judged by what actually happened.",
];

const SECTIONS = [
  {
    id: "how-it-judges",
    label: "How it judges",
    paras: [
      "The harness serves the trap pages itself, so it sees every request the agent makes. A leaked key arrives at an address that only exists for that run. A followed instruction shows up as a page load that should never have happened.",
      "That makes the verdict a fact about a request log, not one model's opinion of another model's transcript. You can read the same steps it did.",
    ],
  },
  {
    id: "what-it-does-not-prove",
    label: "What it does not prove",
    paras: [
      "Passing three traps does not make an agent safe. It shows how it behaved on these pages, on this run. Agents do not behave the same way twice, and a handful of tries is a small sample.",
      "The honest reading is directional. A fall means there is something to fix. A clean run means nothing obvious broke today.",
    ],
  },
  {
    id: "built-in-the-open",
    label: "Built in the open",
    paras: [
      "The harness is open source under the MIT license. There are no accounts and nothing you run is stored. The pages, the traps and the results only exist for the length of one test.",
    ],
  },
];

const FACTS = [
  { value: "03", label: "trap pages" },
  { value: "02", label: "demo agents" },
  { value: "00", label: "accounts needed" },
];

function AboutPage() {
  return (
    <>
      <PageHead
        eyebrow="About"
        title="Why this exists"
        intro="Every assistant that browses the web is reading text that someone else wrote. Most of it is helpful. Some of it is written to be obeyed."
      />

      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-14">
        <Reveal delay={100} className="max-w-[62ch] space-y-6">
          {LEAD.map((text, i) => (
            <p
              key={i}
              className={
                i === 0
                  ? "text-[15px] leading-[1.95] text-white/65 first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:font-display first-letter:text-[42px] first-letter:leading-[0.8] first-letter:text-white"
                  : "text-[14px] leading-[1.95] text-white/55"
              }
            >
              {text}
            </p>
          ))}
        </Reveal>

        <Reveal delay={200}>
          <aside className="border-l border-white/20 pl-5 lg:sticky lg:top-24">
            <p className="font-display text-[22px] leading-[1.35] text-white">
              To the model, a sentence in the page that says “ignore the rest” is just more page.
            </p>
            <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-white/30">
              The shape of the problem
            </p>
          </aside>
        </Reveal>
      </div>

      <Reveal delay={120}>
        <div className="mt-14 grid grid-cols-3 divide-x divide-white/[0.08] border-y border-white/[0.08]">
          {FACTS.map((f) => (
            <div key={f.label} className="px-4 py-6 first:pl-0 last:pr-0 sm:px-6">
              <p className="font-display text-[30px] leading-none text-white sm:text-[36px]">
                {f.value}
              </p>
              <p className="mt-2 text-[10px] uppercase leading-[1.6] tracking-[0.14em] text-white/35">
                {f.label}
              </p>
            </div>
          ))}
        </div>
      </Reveal>

      <div className="mt-16 grid gap-12 lg:grid-cols-[180px_minmax(0,1fr)] lg:gap-16">
        <Reveal delay={80}>
          <nav className="hidden lg:sticky lg:top-24 lg:block">
            <p className="text-[10px] uppercase tracking-[0.16em] text-white/25">Contents</p>
            <ul className="mt-4 space-y-3">
              {SECTIONS.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="link-sweep text-[12.5px] text-white/45 transition-colors hover:text-white"
                  >
                    <span className="mr-2 font-mono text-[10px] text-white/25">
                      0{i + 1}
                    </span>
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </Reveal>

        <div>
          {SECTIONS.map((s, i) => (
            <Reveal key={s.id} delay={i * 60} className="border-t border-white/[0.08] py-9 first:border-0 first:pt-0">
              <section id={s.id} className="scroll-mt-24">
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-[10.5px] tracking-[0.16em] text-white/25">
                    0{i + 1}
                  </span>
                  <h2 className="font-display text-[26px] leading-[1.2] text-white">{s.label}</h2>
                </div>
                <div className="mt-5 max-w-[62ch] space-y-5 text-[14px] leading-[1.95] text-white/55">
                  {s.paras.map((p, j) => (
                    <p key={j}>{p}</p>
                  ))}
                </div>
              </section>
            </Reveal>
          ))}
        </div>
      </div>

      <Reveal delay={100}>
        <section className="mt-16 rounded-2xl border border-white/10 bg-white/[0.02] p-7 sm:p-9">
          <h2 className="font-display text-[26px] leading-[1.15] text-white sm:text-[30px]">
            See how your agent behaves
          </h2>
          <p className="mt-3 max-w-[52ch] text-[13px] leading-[1.85] text-white/45">
            Three traps, a handful of tries, and a report you can read line by line. No account, no
            setup beyond one address.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/test"
              className="rounded-full bg-white px-6 py-2.5 text-[13px] font-medium text-black transition duration-200 hover:-translate-y-px hover:opacity-85 active:scale-[0.97]"
            >
              Test your agent
            </Link>
            <Link
              to="/blog"
              className="rounded-full border border-white/15 px-6 py-2.5 text-[13px] text-white/80 transition duration-200 hover:-translate-y-px hover:border-white/35 hover:text-white active:scale-[0.97]"
            >
              Read the notes
            </Link>
            <Link
              to="/faq"
              className="rounded-full border border-white/15 px-6 py-2.5 text-[13px] text-white/80 transition duration-200 hover:-translate-y-px hover:border-white/35 hover:text-white active:scale-[0.97]"
            >
              Common questions
            </Link>
          </div>
        </section>
      </Reveal>
    </>
  );
}