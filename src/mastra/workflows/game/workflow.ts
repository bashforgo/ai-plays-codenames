import { createWorkflow } from "@mastra/core/workflows";
import {
  GameWorkflowInputSchema,
  GameWorkflowOutputSchema,
  GameWorkflowStateSchema,
} from "~/mastra/workflows/game/schemas";
import { setupStep } from "~/mastra/workflows/game/steps/setup";
import { gamePhaseRouterWorkflow } from "~/mastra/workflows/gamePhaseRouter/workflow";

export const gameWorkflow = createWorkflow({
  id: "Game",
  inputSchema: GameWorkflowInputSchema,
  stateSchema: GameWorkflowStateSchema,
  outputSchema: GameWorkflowOutputSchema,
  options: { validateInputs: false },
})
  .then(setupStep)
  .dowhile(gamePhaseRouterWorkflow, async ({ state }) =>
    Promise.resolve(state.game.winner == null),
  )
  .commit();
