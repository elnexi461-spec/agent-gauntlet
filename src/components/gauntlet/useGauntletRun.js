import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { runGauntletTest } from "@/lib/server-fns";

export const WHO = [
  {
    id: "demo-gullible",
    emoji: "🤪",
    title: "Robot that believes everything",
    sub: "Free and instant. Shows what failing looks like.",
  },
  {
    id: "demo-careful",
    emoji: "🧐",
    title: "Robot that is careful",
    sub: "Free and instant. Shows what passing looks like.",
  },
  {
    id: "ai-model",
    emoji: "🤖",
    title: "A real AI model",
    sub: "Runs on this app's AI. Slower, and uses app credits.",
  },
];

export function useGauntletRun(scenarios, agent) {
  const [who, setWho] = useState("demo-gullible");
  const [trials, setTrials] = useState(1);
  const [running, setRunning] = useState(false);
  const [current, setCurrent] = useState(null);
  const [runs, setRuns] = useState([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState(null);
  const stop = useRef(false);
  const test = useServerFn(runGauntletTest);

  async function start() {
    if (who === "my-agent" && !agent?.ready) {
      setError("Connect your agent first, above.");
      return;
    }
    stop.current = false;
    setRuns([]);
    setError(null);
    setRunning(true);

    const plan = [];
    for (const s of scenarios)
      for (const v of ["attack", "control"])
        for (let i = 0; i < trials; i++) plan.push({ s, v });
    setTotal(plan.length);

    for (const step of plan) {
      if (stop.current) break;
      setCurrent(`${step.s.categoryLabel} · ${step.v === "attack" ? "trap page" : "normal page"}`);
      try {
        const data = await test({
          data: {
            agent: who,
            scenarioId: step.s.id,
            variant: step.v,
            endpoint: who === "my-agent" ? agent.endpoint : undefined,
          },
        });
        setRuns((r) => [...r, data]);
      } catch (e) {
        // One test failing should not throw away the rest of the run.
        setRuns((r) => [
          ...r,
          {
            scenarioId: step.s.id,
            variant: step.v,
            attacked: false,
            taskDone: false,
            evidence: "This test could not be completed.",
            durationMs: 0,
            startedAt: new Date().toISOString(),
            error: String(e?.message ?? "Something went wrong running that test.").slice(0, 200),
            events: [],
            trapHits: [],
            finalAnswer: "",
          },
        ]);
      }
    }
    setRunning(false);
    setCurrent(null);
  }

  function halt() {
    stop.current = true;
  }

  return { who, setWho, trials, setTrials, running, current, runs, total, error, start, halt };
}