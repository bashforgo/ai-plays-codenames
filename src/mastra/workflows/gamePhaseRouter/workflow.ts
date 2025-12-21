import { createWorkflow } from "@mastra/core/workflows";
import { GamePhase } from "~/codenames/game";
import {
  GamePhaseRouterInputSchema,
  GamePhaseRouterOutputSchema,
  GamePhaseRouterStateSchema,
} from "~/mastra/workflows/gamePhaseRouter/schemas";
import { operativePhaseStep } from "~/mastra/workflows/gamePhaseRouter/steps/operativePhase";
import { spymasterPhaseStep } from "~/mastra/workflows/gamePhaseRouter/steps/spymasterPhase";

export const gamePhaseRouterWorkflow = createWorkflow({
  id: "Game phase router",
  inputSchema: GamePhaseRouterInputSchema,
  stateSchema: GamePhaseRouterStateSchema,
  outputSchema: GamePhaseRouterOutputSchema,
})
  .branch([
    [
      async ({ state }) =>
        Promise.resolve(state.game.currentPhase === GamePhase.Spymaster),
      spymasterPhaseStep,
    ],
    [
      async ({ state }) =>
        Promise.resolve(state.game.currentPhase === GamePhase.Operative),
      operativePhaseStep,
    ],
  ])
  .commit();
