import { createStep } from "@mastra/core/workflows";
import { ActionType } from "~/codenames/game";
import {
  GamePhaseRouterInputSchema,
  GamePhaseRouterOutputSchema,
  GamePhaseRouterStateSchema,
} from "~/mastra/workflows/gamePhaseRouter/schemas";

export const spymasterPhaseStep = createStep({
  id: "Spymaster phase",
  inputSchema: GamePhaseRouterInputSchema,
  stateSchema: GamePhaseRouterStateSchema,
  outputSchema: GamePhaseRouterOutputSchema,
  // eslint-disable-next-line @typescript-eslint/unbound-method
  execute: async ({ state, setState }) => {
    const game = state.game.takeAction({
      type: ActionType.Hint,
      hint: "[placeholder]",
      number: Infinity,
    });
    await setState({ game });
    return {};
  },
});
