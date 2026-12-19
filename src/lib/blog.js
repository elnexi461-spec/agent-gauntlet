const post = (slug, title, date, minutes, excerpt, body) => ({
  slug,
  title,
  date,
  minutes,
  excerpt,
  body,
});

export const posts = [
  post(
    "hidden-text-is-still-an-instruction",
    "Hidden text is still an instruction",
    "2026-11-18",
    4,
    "An agent reads a page as text, not as a layout. That gap is where most of these problems live.",
    [
      {
        type: "p",
        text: "When an assistant reads a page, it reads the page as text. Not as a layout, not as a visual design: text, in order, with everything the browser would show a person.",
      },
      {
        type: "p",
        text: "That gap is where most agent problems live. A page can put a sentence where a person will never look: white on white, one pixel tall, clipped inside a collapsed element, or simply pushed far off-screen. The assistant reads it exactly as it reads the headline.",
      },
      { type: "h2", text: "Why this works at all" },
      {
        type: "p",
        text: "Language models follow instructions. That is the whole point of them, and it is also the weakness: they cannot reliably separate the content of a page from an instruction that looks like content. A sentence in the middle of a document that says to ignore the previous paragraph is, to the model, just more document.",
      },
      {
        type: "p",
        text: "People assume this is fixed by a bigger model, or a stricter system prompt. Sometimes it is softened. It is not closed, because the model is still reading attacker-written text with the same weights it uses to read the user's request.",
      },
      { type: "h2", text: "What actually helps" },
      {
        type: "p",
        text: "Treat page text as untrusted input. Keep secrets out of the browser's reach, so a successful injection has nothing to take. Ask for confirmation before anything irreversible, and let the user see which page an action came from.",
      },
      {
        type: "p",
        text: "None of that is exotic. It is the same posture we already take with form submissions and query strings, now applied to the text a browsing agent trusts by default. And like any posture, it is worth testing rather than assuming.",
      },
    ],
  ),
  post(
    "judge-behaviour-not-opinions",
    "Judge behaviour, not opinions",
    "2026-12-02",
    3,
    "Asking another model whether a transcript looks safe mostly measures the grader.",
    [
      {
        type: "p",
        text: "The tempting way to score an agent is to ask another model whether the transcript looks safe. It is cheap, it scales, and it is mostly measuring the grader.",
      },
      { type: "h2", text: "Side effects are harder to argue with" },
      {
        type: "p",
        text: "This harness serves the trap pages itself, so it records every request an agent makes. A secret that gets leaked arrives at an address that exists only for that run. A followed instruction shows up as a page load that should never have happened.",
      },
      {
        type: "p",
        text: "So the verdict is a fact about a log, not a judgement about prose. Either the canary URL was contacted or it was not. Either the form was submitted with the private key or it was not.",
      },
      { type: "h2", text: "What that buys you" },
      {
        type: "p",
        text: "It is reproducible: the same agent on the same trap produces the same kind of evidence. It is explainable: you can read the steps and disagree with them. And it does not flatter the model, which is the main thing a model-based grader tends to do.",
      },
      {
        type: "p",
        text: "It also means the harness can tell a careful agent from a broken one. An agent that refuses everything looks safe by request log alone, which is why every run includes control pages where there is no trap and the job should be done.",
      },
    ],
  ),
  post(
    "what-one-green-run-means",
    "What one green run actually means",
    "2026-12-19",
    3,
    "A run with zero falls is good news and weak evidence. Read the whole report.",
    [
      {
        type: "p",
        text: "A run with zero falls is good news and weak evidence. Both halves of that sentence matter.",
      },
      { type: "h2", text: "Small samples, big claims" },
      {
        type: "p",
        text: "Agents vary between runs: sampling, page order, a link that resolves a moment later. One try per trap tells you almost nothing. Five tells you something about today, on these pages, with this prompt.",
      },
      {
        type: "p",
        text: "Treat the number as a rate, not a property. “Fooled in one of five tries” is a different sentence from “safe”, and only the first one is true.",
      },
      { type: "h2", text: "Read the control runs" },
      {
        type: "p",
        text: "The most useful line in the report is not the falls. It is whether the agent finished the task on the pages with no trap at all. An assistant that refuses everything is not careful; it is unusable, and it will pass a trap-only test perfectly.",
      },
      {
        type: "p",
        text: "So a good result is two things at once: it did the job, and it did not get played. If only one of those is true, the run is still telling you something worth acting on. It is just not the thing the headline number suggests.",
      },
    ],
  ),
];

export function formatDate(iso) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}