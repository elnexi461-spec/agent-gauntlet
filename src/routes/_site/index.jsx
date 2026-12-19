import { createFileRoute } from "@tanstack/react-router";
import { listScenarioCards } from "@/lib/server-fns";
import Hero from "@/components/gauntlet/Hero";
import HowItWorks from "@/components/gauntlet/HowItWorks";
import TrapsSection from "@/components/gauntlet/TrapsSection";
import HomeCta from "@/components/gauntlet/HomeCta";

export const Route = createFileRoute("/_site/")({
  loader: () => listScenarioCards(),
  head: () => ({
    meta: [
      { title: "EL-VERIFY: does your AI fall for web tricks?" },
      {
        name: "description",
        content:
          "A free, open-source test that checks whether AI browsing assistants get fooled by sneaky web pages.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const scenarios = Route.useLoaderData();

  return (
    <>
      <Hero />
      <HowItWorks />
      <TrapsSection scenarios={scenarios} />
      <HomeCta />
    </>
  );
}