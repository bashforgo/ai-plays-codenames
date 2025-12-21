import { createStep } from "@mastra/core/workflows";
import { Game } from "~/codenames/game";
import {
  GameWorkflowSetupStepInputSchema,
  GameWorkflowSetupStepOutputSchema,
  GameWorkflowStateSchema,
} from "~/mastra/workflows/game/schemas";

export const setupStep = createStep({
  id: "Setup",
  inputSchema: GameWorkflowSetupStepInputSchema,
  stateSchema: GameWorkflowStateSchema,
  outputSchema: GameWorkflowSetupStepOutputSchema,
  // eslint-disable-next-line @typescript-eslint/unbound-method
  execute: async ({ setState }) => {
    const game = Game.create();
    await setState({ game });
    return {};
  },
});
