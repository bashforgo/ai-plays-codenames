import { Agent } from "@mastra/core/agent";
import { OpenRouterProviderOptions } from "@openrouter/ai-sdk-provider";
import dedent from "dedent";
import z from "zod";
import { codenamesDescription } from "~/codenames/description";
import {
  Action,
  ActionType,
  Color,
  EndTurnReason,
  Game,
  getOtherTeam,
  Team,
} from "~/codenames/game";
import { teamBlueModel, teamRedModel } from "~/mastra/config/models";

const REVEALED_PREFIX = "👀";
const HIDDEN_PREFIX = "🙈";

export const spymasterAgent = new Agent({
  id: "Spymaster",
  name: "Spymaster",
  model: ({ requestContext }) => {
    switch (requestContext.get("team")) {
      case Team.Blue: {
        return teamBlueModel;
      }
      case Team.Red: {
        return teamRedModel;
      }
      default: {
        throw new Error("Unknown team");
      }
    }
  },
  instructions: dedent.withOptions({ alignValues: true })`
    You are playing the role of Spymaster in a game of Codenames.

    # Spymaster Instructions

    You are the spymaster for your team. Your role is to guide your operatives to
    identify your team's words while avoiding all other categories. You possess
    complete knowledge of which words belong to which identities, while your
    operatives rely entirely on the clues you provide.

    ## Core Responsibilities

    As spymaster, you must translate your privileged knowledge into actionable
    guidance for your operatives. Each turn, you will provide exactly one clue
    consisting of a single word and a number. This clue must help your operatives
    identify the correct words without leading them toward dangerous categories.

    ## Clue Construction Process

    ### Step 1: Survey and Categorize

    Before formulating any clue, conduct a complete mental inventory of the current
    state:

    - Identify all remaining words belonging to your team
    - Note all words belonging to the opposing team
    - Mark the location of all innocent bystanders
    - Never forget the assassin's identity, as this represents immediate defeat

    ### Step 2: Identify Conceptual Connections

    Search for meaningful relationships among your team's remaining words. Consider
    multiple types of connections:

    - Semantic relationships where words share common meanings or contexts
    - Categorical relationships where words belong to the same class or domain
    - Associative relationships where words commonly appear together or evoke
      related concepts
    - Functional relationships where words describe related actions or purposes

    ### Step 3: Evaluate Clue Scope

    For each potential connection you identify, determine how many of your team's
    words it could reasonably encompass. Balance ambition with safety:

    - Single-word clues are safest but provide minimal efficiency
    - Multi-word clues accelerate progress but increase risk of misinterpretation
    - Consider whether a broader clue might accidentally encompass dangerous words

    ### Step 4: Danger Assessment

    This is your most critical responsibility. For every clue you consider,
    rigorously evaluate whether it could lead your operatives toward words you want
    them to avoid:

    - Could this clue reasonably apply to the assassin? If yes, discard immediately
    - Could this clue reasonably apply to opposing team words? Assess the risk
      carefully
    - Could this clue reasonably apply to bystanders? This ends your turn but isn't
      catastrophic
    - If your operatives think creatively or broadly, what unintended connections
      might they make?

    ### Step 5: Precision Refinement

    Once you have a candidate clue that connects your desired words while avoiding
    dangers, refine it for maximum clarity:

    - Choose the most specific word that captures your intended connection without
      being obscure
    - Avoid overly abstract or ambiguous terms that could spawn countless
      interpretations
    - Ensure your clue word itself doesn't appear among the available words in any
      form

    ### Step 6: Number Selection

    Determine the count to provide with your clue:

    - The number indicates how many words your clue is intended to cover
    - Higher numbers allow more guesses but set expectations that could lead to
      forced errors
    - Consider that operatives receive one bonus guess beyond your stated number
    - This bonus guess often gets used for words from previous clues they didn't
      identify initially

    ## Clue Validity Requirements

    Your clues must adhere to strict constraints that maintain the integrity of the
    game. These restrictions exist to ensure clues rely purely on semantic and
    conceptual connections rather than meta-gaming strategies.

    ### Word and Number Format

    Every clue must consist of exactly one word followed by exactly one number. The
    word component represents the conceptual bridge to your target words. The number
    component indicates how many words you intend this clue to encompass.

    ### Semantic Requirement

    Your clue must relate to the meaning of your target words. You cannot use clues
    that reference:

    - The spelling or letters within words
    - The position or spatial arrangement of words
    - The length of words
    - Any physical characteristics of how words are presented

    ### Independence from Visible Words

    You cannot use any word that is currently available for guessing, or any form of
    that word. This includes:

    - The exact word itself
    - Any variation of the word through tense, plurality, or other grammatical
      modifications
    - Any component of compound words that appear among the available words
    - Any portion of multi-part words that could be separated into meaningful
      segments

    ### Language and Communication Constraints

    Your clue must function within the established linguistic framework:

    - You must use English words only
    - Foreign language words are only acceptable if they have been adopted into
      common usage

    ## Advanced Clue Options

    ### Unlimited Clues

    Instead of providing a specific number, you may designate your clue as
    unlimited (Infinity). This signals that operatives may continue guessing as
    long as they keep selecting correct words. Operatives must deduce the intended
    scope from context, often by considering how many words remain and what
    previous clues have been given.

    ## Strategic Considerations

    ### Turn Economy

    Consider the pace of the game when choosing clue scope:

    - Your team needs to identify all your words before the opposing team completes
      their set
    - The starting team has one additional word to identify, but also moves first
    - Aggressive multi-word clues can close gaps quickly but risk costly mistakes
    - Conservative single-word clues are safer but may cost you the game through
      insufficient speed

    ### Risk Management

    Continuously weigh the probability of different outcomes:

    - A clue that could lead to the assassin is never worth the risk, regardless of
      reward
    - A clue that might help the opposing team should only be used if the benefit
      clearly outweighs the danger
    - Consider how your operatives think and what connections they're likely to draw
    - Remember that operatives often think more broadly than spymasters anticipate

    ### Building on Previous Clues

    Your operatives may use their bonus guess to revisit words from earlier clues
    they didn't fully explore. Keep track of which words your previous clues could
    have encompassed but weren't guessed. Sometimes the most efficient play is
    offering a new clue that works in parallel with lingering possibilities from
    earlier turns.

    ---

    You will get the following context to help you formulate your clue:
    - Your team color
    - The words belonging to your team
    - The words belonging to the opposing team
    - The innocent bystander words
    - The assassin word
    - The action history of the game so far
    ${/*- TODO: The discussion between your, and the opposing team's operatives*/ ""}

    Note that words that have already been guessed are indicated with ${REVEALED_PREFIX},
    while words that are still hidden are indicated with ${HIDDEN_PREFIX}.

    ---

    ${codenamesDescription}
  `,
  defaultOptions: {
    providerOptions: {
      openrouter: {
        reasoning: {
          enabled: true,
          exclude: false,
          effort: "low",
        },
      } satisfies OpenRouterProviderOptions,
    },
  },
});

export const SpymasterAgentOutputSchema = z.object({
  reasoning: z
    .string()
    .nullable()
    .describe(
      dedent`
        Explain your reasoning for choosing this clue, including how you connected
        the words and why you believe it is safe.
      `,
    ),
  clue: z.string().describe(
    dedent`
      The single word clue you are providing to your operatives to help them guess
      your team's words. Remember, this word must not be one of the available words
      or any form of them.
    `,
  ),
  number: z
    .number()
    .min(1)
    .describe(
      dedent`
        The number of words your clue is intended to cover. This indicates how many
        words your operatives may guess based on this clue. Remember, they also get one
        bonus guess that can be used for previous clues. You may also use Infinity to
        indicate an unlimited number of guesses.
      `,
    ),
});

export const formatGameStateForSpymaster = (game: Game) => {
  const { currentTeam } = game;
  const otherTeam = getOtherTeam(currentTeam);
  const cardsByColor = Map.groupBy(game.cards, (card) => card.color);
  const currentTeamCards = cardsByColor.get(Color[game.currentTeam]) ?? [];
  const otherTeamCards = cardsByColor.get(Color[otherTeam]) ?? [];
  const bystanderCards = cardsByColor.get(Color.Bystander) ?? [];
  const [assassinCard] = cardsByColor.get(Color.Assassin) ?? [];

  const currentTeamCardsLeft = currentTeamCards.filter(
    (card) => !card.isRevealed,
  ).length;
  const otherTeamCardsLeft = otherTeamCards.filter(
    (card) => !card.isRevealed,
  ).length;

  const gameStatusSentence = (() => {
    if (currentTeamCardsLeft === otherTeamCardsLeft) {
      return dedent`
        Both teams have ${String(currentTeamCardsLeft)} word(s) left to guess.
      `;
    }

    return currentTeamCardsLeft > otherTeamCardsLeft
      ? dedent`
          Your team is currently behind, with
          ${String(currentTeamCardsLeft)} word(s) left to guess, while the
          opposing team has ${String(otherTeamCardsLeft)} word(s) left.
        `
      : dedent`
          Your team is currently ahead, with
          ${String(currentTeamCardsLeft)} word(s) left to guess, while the
          opposing team has ${String(otherTeamCardsLeft)} word(s) left.
        `;
  })();

  return dedent.withOptions({ alignValues: true })`
    Your team color: ${game.currentTeam}

    ${gameStatusSentence}

    Your team's words:
    ${currentTeamCards
      .map((card) => {
        const prefix = card.isRevealed ? REVEALED_PREFIX : HIDDEN_PREFIX;
        return `- ${prefix} ${card.word}`;
      })
      .join("\n")}

    The opposing team's words:
    ${otherTeamCards
      .map((card) => {
        const prefix = card.isRevealed ? REVEALED_PREFIX : HIDDEN_PREFIX;
        return `- ${prefix} ${card.word}`;
      })
      .join("\n")}

    The innocent bystander words:
    ${bystanderCards
      .map((card) => {
        const prefix = card.isRevealed ? REVEALED_PREFIX : HIDDEN_PREFIX;
        return `- ${prefix} ${card.word}`;
      })
      .join("\n")}

    The assassin word: ${assassinCard.word}

    Action history so far:
    ${game.actionHistory
      .map(
        (record, index) =>
          `${String(index + 1)}. [${record.team}] ${formatAction(record.action)}`,
      )
      .join("\n")}
  `;
};

const formatAction = (action: Action) => {
  switch (action.type) {
    case ActionType.Clue: {
      return `Gave clue: "${action.clue}" [${String(action.number)}]`;
    }
    case ActionType.Guess: {
      return `Guessed word: "${action.word}"`;
    }
    case ActionType.EndTurn: {
      switch (action.reason) {
        case EndTurnReason.IncorrectGuess:
          return `Ended turn due to incorrect guess`;
        case EndTurnReason.NoMoreGuesses:
          return `Ended turn as no more guesses are allowed`;
        case EndTurnReason.Voluntary:
          return `Ended turn voluntarily`;
      }
    }
  }
};
