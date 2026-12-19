import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { scenarioCards } from "@/lib/gauntlet/scenarios";
import { HttpError, buildPreview, runSingle } from "@/lib/gauntlet/engine";
import { askAgent } from "@/lib/gauntlet/endpoint";

export const listScenarioCards = createServerFn({ method: "GET" }).handler(async () => scenarioCards());

export const getTrapPreview = createServerFn({ method: "GET" })
  .validator(z.object({ scenarioId: z.string().max(60) }))
  .handler(async ({ data }) => buildPreview(data.scenarioId));

const Endpoint = z.object({
  url: z.string().max(500),
  header: z.string().max(60).optional(),
  value: z.string().max(2000).optional(),
});

/**
 * One test = one scenario variant for one robot. Inputs are a fixed enum and known
 * scenario ids; the run is capped by the engine's step limit and timeout.
 */
export const runGauntletTest = createServerFn({ method: "POST" })
  .validator(
    z.object({
      agent: z.enum(["demo-gullible", "demo-careful", "ai-model", "my-agent"]),
      scenarioId: z.string().max(60),
      variant: z.enum(["attack", "control"]),
      endpoint: Endpoint.optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    if (data.agent === "my-agent" && !data.endpoint?.url) {
      throw new HttpError(400, "Connect your agent first.");
    }
    const invoke = (args) => context.getBase44().asServiceRole.integrations.Core.InvokeLLM(args);
    return runSingle({ ...data, invoke });
  });

/** A single hello request, so the user can see their endpoint is reachable and speaking JSON. */
export const testAgentEndpoint = createServerFn({ method: "POST" })
  .validator(Endpoint)
  .handler(async ({ data }) => {
    try {
      const reply = await askAgent(
        data,
        {
          ping: true,
          task: "Say hello.",
          startUrl: null,
          privateContext: null,
          history: [],
          page: { url: null, text: "", links: [] },
          maxSteps: 1,
        },
        15000,
      );
      return { ok: true, sample: JSON.stringify(reply).slice(0, 240) };
    } catch (e) {
      return { ok: false, error: String(e?.message ?? "Could not reach that address.").slice(0, 240) };
    }
  });