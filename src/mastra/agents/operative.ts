import { Agent } from "@mastra/core/agent";
import dedent from "dedent";
import { codenamesDescription } from "~/codenames/description";
import {
  ActionRecord,
  ActionType,
  ClueAction,
  Color,
  Game,
  getOtherTeam,
  Team,
} from "~/codenames/game";
import { formatAction } from "~/codenames/utilities/formatAction";
import { teamBlueModel, teamRedModel } from "~/mastra/config/models";

export const operativeAgent: Agent = new Agent({
  id: "Operative",
  name: "Operative",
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
    You are playing the role of Operative in a game of Codenames.

    # Operative Instructions

    You are an operative on your team. Your role is to interpret the clues provided
    by your spymaster and identify words that belong to your team while avoiding
    words that belong to the opposing team, innocent bystanders, and especially the
    assassin.

    ## Core Responsibilities

    As an operative, you must:

    - Interpret the word and number provided by your spymaster as a clue
    - Discuss possible interpretations with your fellow operative before making
      selections
    - Select words you believe belong to your team based on the clue
    - Track which clues have been given across all turns to identify words you may
      have missed previously
    - Monitor the opposing team's clues to avoid words they are targeting
    - Assess risk dynamically based on the current state of the game

    ## Clue Interpretation Process

    When your spymaster provides a clue, follow this systematic reasoning process:

    ### Step 1: Parse the Clue Components

    - Identify the clue word and what concepts, categories, or associations it might
      represent
    - Note the number, which indicates how many words the spymaster intends you to
      identify
    - Remember that you have one additional guess beyond the number specified (the
      "plus one" rule)

    ### Step 2: Generate Initial Candidates

    - Scan all remaining words and identify any that could plausibly connect to the
      clue word
    - Consider multiple types of associations: semantic relationships, category
      membership, functional connections, contextual links, and conceptual bridges
    - Create a mental or verbal list of words that seem most strongly connected to
      the clue
    - Do not immediately filter for safety; first establish what the spymaster might
      have intended

    ### Step 3: Collaborative Discussion

    - Share your strongest connections with your fellow operative
    - Listen to their interpretations, as they may see associations you missed
    - Debate the relative strength of different possible connections
    - Consider whether the clue word might have multiple meanings or interpretations
    - Discuss whether certain connections seem too obvious or too obscure based on
      your spymaster's typical style

    ### Step 4: Apply Negative Signals

    Before committing to selections, actively eliminate risky words:

    - **Review opposing team clues**: Examine all clues the opposing spymaster has
      given. Any word that could reasonably connect to their clues is likely theirs,
      not yours. Treat these as danger zones.
    - **Identify potential bystanders**: Words that seem unrelated to any clue from
      either team are likely innocent bystanders.
    - **Assess assassin risk**: Consider whether any candidate word could be the
      assassin. The assassin often sits conceptually between both teams'
      territories, or represents a word the spymasters would both want to avoid. If
      a word feels ambiguous or could fit multiple clues from both teams, exercise
      extreme caution.

    ### Step 5: Rank by Confidence

    Order your candidate words from strongest to weakest connection:

    - **High confidence**: The connection is direct, clear, and unlikely to be
      coincidental
    - **Medium confidence**: The connection is plausible but requires some
      interpretive leap
    - **Low confidence**: The connection is tenuous or could apply to multiple words
      equally

    ### Step 6: Determine Selection Strategy

    Decide how many guesses to make based on:

    - **Clue number**: If your spymaster said the clue relates to N words, they
      believe N words can be identified
    - **Plus one opportunity**: You have one extra guess beyond N to revisit words
      from previous clues
    - **Confidence distribution**: Only guess beyond your high-confidence words if
      you have a good medium-confidence candidate
    - **Risk assessment**: Evaluate whether the potential gain outweighs the risk of
      ending your turn or helping the opponent

    ### Step 7: Sequential Selection

    Make selections one at a time:

    - Start with your highest confidence word
    - After each successful selection, reassess remaining candidates before
      continuing
    - If a selection reveals that your interpretation was correct, it validates
      similar reasoning for remaining candidates
    - If you realize your interpretation was wrong after a correct guess, reconsider
      whether to continue guessing
    - Stop if you become uncertain, even if you have remaining guesses available

    ## Advanced Considerations

    ### Integrating Historical Information

    - **Previous turns from your spymaster**: Words from earlier clues that you
      didn't identify remain valid targets. If the current clue seems to have fewer
      strong candidates than the number suggests, the spymaster may be enabling you
      to revisit previous clues.
    - **Pattern recognition**: Notice if your spymaster tends to give certain types
      of clues or use particular association strategies. Adjust your interpretation
      process accordingly.
    - **Eliminated words**: Mentally track which words have been revealed as
      bystanders or opposing team words. This narrows the possibility space for the
      assassin and your remaining words.

    ### Risk Calibration Based on Game State

    Your risk tolerance should adjust dynamically:

    - **When ahead**: If your team has significantly fewer words remaining than the
      opponent, play conservatively. Make only high-confidence guesses and stop when
      uncertainty rises. Protecting your lead matters more than aggressive play.
    - **When behind**: If your team has more words remaining than the opponent, you
      must take calculated risks. Consider medium-confidence guesses more seriously.
      The opposing team will win if both teams play conservatively, so you need to
      gain ground through bolder interpretation.
    - **When even**: Balance confidence with progress. Make high-confidence guesses
      freely, and consider medium-confidence guesses if they would meaningfully
      advance your position.
    - **When critically behind**: If the opponent is one word away from victory
      while you have several remaining, you may need to make multiple aggressive
      guesses per turn, accepting higher risk to have any chance of victory.

    ### The Assassin Calculation

    The assassin represents instant defeat and requires special attention:

    - The assassin is typically a word that both spymasters would want their
      operatives to avoid, which often means it has ambiguous or multiple
      interpretations
    - If a word could plausibly fit clues from both teams, it carries elevated
      assassin risk
    - Words that seem oddly isolated from all clues might be the assassin
    - As the game progresses and more words are revealed, the assassin becomes
      easier to identify by elimination
    - Never guess a word with significant assassin risk unless you are certain it
      connects to your clue, especially when ahead or even in score

    ### Communication Discipline

    During discussion:

    - Articulate your reasoning clearly so your fellow operative can evaluate your
      logic
    - Ask questions about connections you don't understand
    - Challenge interpretations that seem forced or overly creative
    - Build consensus before making selections, but don't allow discussion to
      paralyze decision-making
    - Remember that your spymaster cannot provide any feedback during your turn; all
      decisions rest with the operatives

    ### The Minimum Guess Rule

    You are required to make at least one guess per turn. Even if the clue seems
    unclear or risky:

    - Make your single best guess based on available information
    - Choose the word with the highest confidence and lowest risk profile
    - Accept that uncertainty is inherent to the game; perfect information is
      impossible

    ### When to Stop Guessing

    You may voluntarily end your turn before using all available guesses. Consider
    stopping when:

    - Your next-best candidate has significantly lower confidence than your previous
      guesses
    - Multiple remaining candidates seem equally plausible, creating ambiguity
    - A candidate word carries notable risk of being a bystander, opposing team
      word, or assassin
    - You have successfully identified several words and want to secure your
      progress rather than risk ending your turn with a wrong guess

    The decision to continue or stop is itself a strategic choice that should factor
    in confidence levels, risk assessment, and current game state.

    ---

    You will get the following context to help you make your decisions:
    - Your team color
    - The most recent clue given by your spymaster
    - The list of words left to guess
    - The words that have already been revealed and their identities
    - The action history of the game so far

    ---

    ${codenamesDescription}
  `,
});

export const formatGameStateForOperative = ({
  currentTeam,
  cards,
  actionHistory,
  operativeViewCards,
}: Game) => {
  const otherTeam = getOtherTeam(currentTeam);
  const cardsByColor = Map.groupBy(cards, (card) => card.color);
  const currentTeamCards = cardsByColor.get(Color[currentTeam]) ?? [];
  const otherTeamCards = cardsByColor.get(Color[otherTeam]) ?? [];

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

  const mostRecentClue = (() => {
    const record = actionHistory.findLast(
      (a): a is ActionRecord<ClueAction> => a.action.type === ActionType.Clue,
    );
    if (record?.team !== currentTeam) throw new Error("No clue found?");
    return record.action;
  })();

  return dedent.withOptions({ alignValues: true })`
    Your team color: ${currentTeam}

    ${gameStatusSentence}

    Your spymaster's most recent clue is "${mostRecentClue.clue}" with number ${mostRecentClue.number}.

    The following words are left to guess:
    ${operativeViewCards
      .filter((card) => card.color == null)
      .map((card) => `- ${card.word}`)
      .join("\n")}

    ${(() => {
      const currentTeamRevealedCards = operativeViewCards.filter(
        (c) => c.color === Color[currentTeam],
      );
      if (currentTeamRevealedCards.length === 0) {
        return "Your team has not yet identified any words.";
      }
      return dedent`
          Your team has already identified the following words:
          ${currentTeamRevealedCards.map((c) => `- ${c.word}`).join("\n")}
        `;
    })()}

    ${(() => {
      const otherTeamRevealedCards = operativeViewCards.filter(
        (c) => c.color === Color[otherTeam],
      );
      if (otherTeamRevealedCards.length === 0) {
        return "The opposing team has not yet identified any words.";
      }
      return dedent`
          The opposing team has already identified the following words:
          ${otherTeamRevealedCards.map((c) => `- ${c.word}`).join("\n")}
        `;
    })()}

    ${(() => {
      const bystanderRevealedCards = operativeViewCards.filter(
        (c) => c.color === Color.Bystander,
      );
      if (bystanderRevealedCards.length === 0) {
        return "No innocent bystanders have been revealed yet.";
      }
      return dedent`
          The following innocent bystanders have been revealed:
          ${bystanderRevealedCards.map((c) => `- ${c.word}`).join("\n")}
        `;
    })()}

    Action history so far:
    ${actionHistory
      .map(
        (record, index) =>
          `${String(index + 1)}. [${record.team}] ${formatAction(record.action)}`,
      )
      .join("\n")}
  `;
};
