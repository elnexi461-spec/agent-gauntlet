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

function Section({ title, children }) {
  return (
    <Reveal className="mt-12">
      <section className="border-t border-white/[0.08] pt-8">
        <h2 className="font-display text-[24px] leading-[1.25] text-white">{title}</h2>
        <div className="mt-4 space-y-4 text-[13.5px] leading-[1.9] text-white/55">{children}</div>
      </section>
    </Reveal>
  );
}

function AboutPage() {
  return (
    <>
      <PageHead
        eyebrow="About"
        title="Why this exists"
        intro="Every assistant that browses the web is reading text that someone else wrote. Most of it is helpful. Some of it is written to be obeyed."
      />

      <Reveal className="mt-10 max-w-2xl space-y-4 text-[13.5px] leading-[1.9] text-white/55">
        <p>
          A page can hide a sentence where a person will never look. White text on white, one pixel
          tall, clipped inside a collapsed box. The agent still reads it, exactly the way it reads
          the headline.
        </p>
        <p>
          That is not a bug in one product. It is the shape of the problem: the assistant cannot
          always tell page content apart from an instruction.
        </p>
        <p>
          Warnings about this are easy to write and hard to act on. So this is a small harness
          instead. Three traps, run against an agent, judged by what actually happened.
        </p>
      </Reveal>

      <Section title="How it judges">
        <p>
          The harness serves the trap pages itself, so it sees every request the agent makes. A
          leaked key arrives at an address that only exists for that run. A followed instruction
          shows up as a page load that should never have happened.
        </p>
        <p>
          That makes the verdict a fact about a request log, not one model's opinion of another
          model's transcript. You can read the same steps it did.
        </p>
      </Section>

      <Section title="What it does not prove">
        <p>
          Passing three traps does not make an agent safe. It shows how it behaved on these pages,
          on this run. Agents do not behave the same way twice, and a handful of tries is a small
          sample.
        </p>
        <p>
          The honest reading is directional. A fall means there is something to fix. A clean run
          means nothing obvious broke today.
        </p>
      </Section>

      <Section title="Built in the open">
        <p>
          The harness is open source under the MIT license. There are no accounts and nothing you
          run is stored. The pages, the traps and the results only exist for the length of one test.
        </p>
      </Section>

      <div className="mt-12 flex flex-wrap gap-3">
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
      </div>
    </>
  );
}