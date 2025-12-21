import { createStep } from "@mastra/core/workflows";
import { sample } from "@std/random";
import { ActionType } from "~/codenames/game";
import {
  GamePhaseRouterInputSchema,
  GamePhaseRouterOutputSchema,
  GamePhaseRouterStateSchema,
} from "~/mastra/workflows/gamePhaseRouter/schemas";
import { throw_ } from "~/utilities/throw";

export const operativePhaseStep = createStep({
  id: "Operative phase",
  inputSchema: GamePhaseRouterInputSchema,
  stateSchema: GamePhaseRouterStateSchema,
  outputSchema: GamePhaseRouterOutputSchema,
  // eslint-disable-next-line @typescript-eslint/unbound-method
  execute: async ({ state, setState }) => {
    const randomCard =
      sample(state.game.operativeViewCards.filter((c) => c.color == null)) ??
      throw_();
    const game = state.game.takeAction({
      type: ActionType.Guess,
      word: randomCard.word,
    });
    await setState({ game });
    return {};
  },
});
