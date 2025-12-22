import { Mastra } from "@mastra/core/mastra";
import { PinoLogger } from "@mastra/loggers";
import { Observability } from "@mastra/observability";
import { spymasterAgent } from "~/mastra/agents/spymaster";
import { storage } from "~/mastra/config/storage";
import { gameWorkflow } from "~/mastra/workflows/game/workflow";

export const mastra = new Mastra({
  agents: {
    spymasterAgent,
  },
  workflows: {
    gameWorkflow,
  },
  storage,
  logger: new PinoLogger({
    name: "Mastra",
    level: "info",
  }),
  observability: new Observability({
    default: { enabled: true },
  }),
  bundler: { sourcemap: true },
});
