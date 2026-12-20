import { createFileRoute } from "@tanstack/react-router";
import { listScenarioCards } from "@/lib/server-fns";
import PageHead from "@/components/gauntlet/PageHead";
import Reveal from "@/components/ui/reveal";
import ConnectAgent from "@/components/gauntlet/ConnectAgent";
import RunSetup from "@/components/gauntlet/RunSetup";
import ResultsPanel from "@/components/gauntlet/ResultsPanel";
import { useAgentConnection } from "@/components/gauntlet/useAgentConnection";
import { useGauntletRun } from "@/components/gauntlet/useGauntletRun";

export const Route = createFileRoute("/_site/test")({
  loader: () => listScenarioCards(),
  head: () => ({
    meta: [
      { title: "Test your agent · EL-VERIFY" },
      {
        name: "description",
        content:
          "Connect your own browsing agent and run it against three traps. No account, nothing stored.",
      },
    ],
  }),
  component: TestPage,
});

function TestPage() {
  const scenarios = Route.useLoaderData();
  const agent = useAgentConnection();
  const run = useGauntletRun(scenarios, agent);
  const planned = scenarios.length * 2 * run.trials;

  return (
    <>
      <PageHead
        eyebrow="The harness"
        title="Test your agent"
        intro="Connect an agent you control, or start with a demo. Each test is a short run on a page we serve ourselves. Passing does not make an agent safe. It only shows how it behaved today."
      />

      <Reveal delay={100}>
        <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 border-y border-white/[0.08] py-4 text-center">
          {scenarios.map((s) => (
            <span key={s.id} className="text-[11.5px] text-white/40">
              <span className="text-[9.5px] uppercase tracking-[0.16em] text-white/25">
                {s.categoryLabel}
              </span>
              <span className="mx-2 text-white/15">/</span>
              {s.title}
            </span>
          ))}
        </div>
      </Reveal>

      <div className="mt-10 grid items-start gap-4 lg:grid-cols-2">
        <Reveal delay={140}>
          <ConnectAgent agent={agent} />
        </Reveal>
        <Reveal delay={220}>
          <RunSetup run={run} planned={planned} agent={agent} />
        </Reveal>
      </div>

      {run.runs.length > 0 && (
        <Reveal delay={120}>
          <ResultsPanel run={run} scenarios={scenarios} />
        </Reveal>
      )}
    </>
  );
}