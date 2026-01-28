import { createTool } from "@mastra/core/tools";
import { createStep } from "@mastra/core/workflows";
import { ModelMessage } from "ai";
import dedent from "dedent";
import z from "zod";
import { ActionType, EndTurnReason } from "~/codenames/game";
import {
  formatGameStateForOperative,
  operativeAgent,
} from "~/mastra/agents/operative";
import { createTeamRequestContext } from "~/mastra/utilities/createTeamRequestContext";
import {
  GamePhaseRouterInputSchema,
  GamePhaseRouterOutputSchema,
  GamePhaseRouterStateSchema,
} from "~/mastra/workflows/gamePhaseRouter/schemas";

export const operativePhaseStep = createStep({
  id: "Operative phase",
  inputSchema: GamePhaseRouterInputSchema,
  stateSchema: GamePhaseRouterStateSchema,
  outputSchema: GamePhaseRouterOutputSchema,
  // eslint-disable-next-line @typescript-eslint/unbound-method
  execute: async ({ tracingContext, state, setState }) => {
    const wordsLeftToGuess = state.game.operativeViewCards
      .filter((c) => c.color == null)
      .map((c) => c.word);
    const formattedGameState = formatGameStateForOperative(state.game);

    const discussion: ModelMessage[] = [
      { role: "user", content: formattedGameState },
    ];
    let shouldStop = false;

    const discussTool = createTool({
      id: "Discuss",
      description: dedent`
        Discuss your thoughts about the spymaster's clue with your operative
        teammate. Ask questions, share reasoning, and collaborate to decide on the
        best words to guess. Always ask your teammate to challenge your thoughts and
        provide their perspective.

        It is important to get consensus before making any decisions.

        Your teammate can see the same game state as you, so you can refer to the
        cards on the table while discussing.

        When it's appropriate, ask your teammate if it is time to end your turn.
      `,
      inputSchema: z.object({ message: z.string() }),
      execute: async ({ message }, { tracingContext, requestContext } = {}) => {
        discussion.push({ role: "user", content: message });
        const result = await operativeAgent.generate(discussion, {
          tracingContext,
          requestContext,
        });
        const response = result.text;
        discussion.push({ role: "assistant", content: response });
        return { response };
      },
    });

    const guessTool = createTool({
      id: "Guess",
      description: dedent`
        Make a guess by selecting one of the words left to guess. Only use
        this tool once you have discussed your options with your teammate.
      `,
      inputSchema: z.object({ word: z.enum(wordsLeftToGuess) }),
      execute: async ({ word }) => {
        shouldStop = true;
        const game = state.game.takeAction({
          type: ActionType.Guess,
          word,
        });
        await setState({ game });
        return { success: true };
      },
    });

    const endTurnVoluntarilyTool = createTool({
      id: "End turn voluntarily",
      description: dedent`
        End your turn voluntarily even if you have remaining guesses. You must
        make at least one guess before ending your turn. Consider ending your
        turn once you think you've identified all the words you can based on your
        spymaster's clue. You may also choose to end your turn to avoid the risk of
        accidentally guessing the wrong word.
      `,
      inputSchema: z.object({}),
      execute: async () => {
        shouldStop = true;
        const game = state.game.takeAction({
          type: ActionType.EndTurn,
          reason: EndTurnReason.Voluntary,
        });
        await setState({ game });
        return { success: true };
      },
    });

    await operativeAgent.generate(formattedGameState, {
      tracingContext,
      requestContext: createTeamRequestContext(state.game.currentTeam),
      stopWhen: async () => Promise.resolve(shouldStop),
      toolsets: {
        default: { discussTool, guessTool, endTurnVoluntarilyTool },
      },
    });

    return {};
  },
});
