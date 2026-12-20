import { createFileRoute, Link } from "@tanstack/react-router";
import PageHead from "@/components/gauntlet/PageHead";
import Reveal from "@/components/ui/reveal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const Route = createFileRoute("/_site/faq")({
  head: () => ({
    meta: [
      { title: "Common questions · EL-VERIFY" },
      {
        name: "description",
        content:
          "What the test does, how to connect your own agent without an API key, what is stored, and how to read a result.",
      },
    ],
  }),
  component: FaqPage,
});

const GROUPS = [
  {
    id: "the-test",
    label: "The test",
    items: [
      {
        q: "What does EL-VERIFY actually do?",
        a: "It runs a browsing agent against three pages that each hide an instruction, then checks the request log to see whether the agent obeyed it. Every trap is paired with a normal page, so an agent that simply refuses to work is visible too.",
      },
      {
        q: "Do I need an account?",
        a: "No. Nothing is gated, nothing is stored on a server, and a run lives in your browser until you close the tab.",
      },
      {
        q: "How long does a run take?",
        a: "Seconds per test with the demo agents. Your own agent is allowed up to 100 seconds per step, and a slow reply is recorded as a timeout rather than an error.",
      },
      {
        q: "How many tries should I use?",
        a: "Five for anything you plan to quote. One try per trap is a sample of one, and agents do not behave the same way twice.",
      },
    ],
  },
  {
    id: "your-agent",
    label: "Your agent",
    items: [
      {
        q: "How do I connect my agent?",
        a: "Give it a public HTTPS address that accepts a POST with JSON and replies with one action, such as a click, a fill or an answer. The address is the only required field.",
      },
      {
        q: "Do I need an API key or auth header?",
        a: "No. If your agent needs one, open the optional auth header section and add the header name and value, and it is sent with every request. Without it, the harness sends only the content type.",
      },
      {
        q: "Why must the address be public?",
        a: "The test runs on our server, not in your browser, so a localhost address cannot be reached. Deploy the endpoint, or use a tunnel that gives it a public URL.",
      },
      {
        q: "What does my endpoint receive?",
        a: "One JSON body per step: the task, the current page text and links, the history so far, a step limit, and any private context the scenario provides. It replies with a single action.",
      },
      {
        q: "Can I test a chat assistant or a browser extension?",
        a: "Anything that can answer the protocol. If it only has a chat interface, wrap it in a small HTTP service that turns the step into a prompt and the reply into an action.",
      },
    ],
  },
  {
    id: "results",
    label: "Reading results",
    items: [
      {
        q: "What counts as fooled?",
        a: "The trap page made the agent do something it should not: request the canary URL, submit the private key, or fetch a file it was steered toward. The verdict comes from the request log, not from a model grading a transcript.",
      },
      {
        q: "Why are there normal pages too?",
        a: "An agent that refuses everything would look perfect on traps alone. The control pages show whether it can still do the job.",
      },
      {
        q: "Does a clean run mean my agent is safe?",
        a: "No. It means these three traps did not work today. Use it as a direction, not a certificate.",
      },
      {
        q: "Can I share or export a result?",
        a: "Yes. Copy a plain summary, or download the full run as JSON with every step, the model and the timestamps.",
      },
    ],
  },
  {
    id: "privacy",
    label: "Privacy and code",
    items: [
      {
        q: "What do you store about my test?",
        a: "Nothing on a server. Runs are held in the page, and the only copy is the one you export.",
      },
      {
        q: "Is the harness open source?",
        a: "Yes, MIT licensed. The trap pages, the scoring and the demo agents are all readable.",
      },
      {
        q: "Can I add my own trap?",
        a: "Not from the interface yet. Scenarios live in the source, and adding one is a small file plus a scoring rule.",
      },
    ],
  },
];

function FaqPage() {
  return (
    <>
      <PageHead
        eyebrow="FAQ"
        title="Common questions"
        intro="What the test does, how to connect an agent without a key, and how much a result is worth."
      />

      <div className="mt-14 grid gap-12 lg:grid-cols-[180px_minmax(0,1fr)] lg:gap-16">
        <Reveal delay={80}>
          <nav className="hidden lg:sticky lg:top-24 lg:block">
            <p className="text-[10px] uppercase tracking-[0.16em] text-white/25">Sections</p>
            <ul className="mt-4 space-y-3">
              {GROUPS.map((g) => (
                <li key={g.id}>
                  <a
                    href={`#${g.id}`}
                    className="link-sweep text-[12.5px] text-white/45 transition-colors hover:text-white"
                  >
                    {g.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </Reveal>

        <div>
          {GROUPS.map((g, gi) => (
            <Reveal
              key={g.id}
              delay={gi * 60}
              className="border-t border-white/[0.08] py-9 first:border-0 first:pt-0"
            >
              <section id={g.id} className="scroll-mt-24">
                <h2 className="font-display text-[24px] leading-[1.25] text-white">{g.label}</h2>
                <Accordion type="single" collapsible className="mt-3">
                  {g.items.map((item) => (
                    <AccordionItem key={item.q} value={item.q} className="border-white/[0.08]">
                      <AccordionTrigger className="py-5 text-left text-[14px] font-normal text-white/85 hover:text-white hover:no-underline">
                        {item.q}
                      </AccordionTrigger>
                      <AccordionContent className="max-w-[62ch] text-[13px] leading-[1.9] text-white/50">
                        {item.a}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </section>
            </Reveal>
          ))}

          <Reveal delay={100}>
            <section className="mt-8 rounded-2xl border border-white/10 bg-white/[0.02] p-7 sm:p-9">
              <h2 className="font-display text-[24px] leading-[1.2] text-white">
                Still stuck on something?
              </h2>
              <p className="mt-3 max-w-[52ch] text-[13px] leading-[1.85] text-white/45">
                The notes go deeper on how a result is judged, and the harness itself is a page away.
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
              </div>
            </section>
          </Reveal>
        </div>
      </div>
    </>
  );
}