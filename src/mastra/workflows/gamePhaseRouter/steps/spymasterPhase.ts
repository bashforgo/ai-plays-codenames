import { createStep } from "@mastra/core/workflows";
import { ActionType } from "~/codenames/game";
import {
  formatGameStateForSpymaster,
  spymasterAgent,
  SpymasterAgentOutputSchema,
} from "~/mastra/agents/spymaster";
import { createTeamRequestContext } from "~/mastra/utilities/createTeamRequestContext";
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
  execute: async ({ tracingContext, state, setState }) => {
    const result = await spymasterAgent.generate(
      formatGameStateForSpymaster(state.game),
      {
        tracingContext,
        requestContext: createTeamRequestContext(state.game.currentTeam),
        structuredOutput: { schema: SpymasterAgentOutputSchema },
      },
    );
    const { clue, number } = result.object;
    const game = state.game.takeAction({ type: ActionType.Clue, clue, number });
    await setState({ game });
    return {};
  },
});
