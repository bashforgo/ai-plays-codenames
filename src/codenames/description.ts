import dedent from "dedent";

export const codenamesDescription = dedent`
  # Codenames Game Flow

  Codenames is a team-based word association game played between two competing
  teams: the red team and the blue team. Each team consists of one spymaster and
  one or more operatives, with these roles having fundamentally different
  information and responsibilities during gameplay.

  ## Information Asymmetry

  The central mechanic of Codenames revolves around hidden information. There are
  multiple words in play, each with a secret identity that only the spymasters
  know. These identities fall into four categories: red team agents, blue team
  agents, innocent bystanders, and a single assassin. The operatives see only the
  words themselves, while the spymasters possess knowledge of which words
  correspond to which identities.

  ## Turn Structure

  Teams alternate taking turns, with one team designated to go first. This
  starting team has one additional word to identify compared to their opponents.
  Each turn follows a consistent pattern where the active team attempts to
  identify their own words while avoiding words that belong to other categories.

  During a team's turn, their spymaster provides guidance by offering a clue
  consisting of two components: a single word and a number. This clue is designed
  to help the operatives make connections between the available words and identify
  which ones belong to their team. The operatives then discuss the clue among
  themselves and make guesses by selecting words they believe match their team's
  identity.

  ## Guess Resolution and Turn Continuation

  When an operative selects a word, its true identity is revealed to all players.
  The outcome of this guess determines whether the turn continues or ends. If the
  selected word belongs to the active team, the operatives may continue guessing.
  They can make additional guesses up to the number specified in the clue, plus
  one additional guess. This bonus guess allows teams to revisit words from
  previous turns' clues that they may not have identified earlier.

  If the operatives select a word that does not belong to their team, their turn
  ends immediately. The team whose turn just ended then watches as the opposing
  team takes their turn following the same structure.

  ## Turn Termination

  A team's turn can end in several ways. The operatives may choose to stop
  guessing voluntarily, even if they haven't used all available guesses. However,
  they must make at least one guess per turn. Alternatively, if they select a word
  belonging to the opposing team, their turn ends and they have inadvertently
  helped their opponents progress toward victory. If they select an innocent
  bystander, their turn simply ends without further consequence beyond losing the
  opportunity to continue guessing.

  ## Victory and Defeat Conditions

  The primary path to victory is identifying all words belonging to your team.
  This can happen during your own turn through successful guessing, or even during
  the opponent's turn if they accidentally select your final word. The game can
  also end abruptly if either team selects the assassin, resulting in immediate
  defeat for that team and victory for their opponents.

  The game continues with teams alternating turns until one of these victory or
  defeat conditions is met. The interplay between the spymaster's knowledge and
  the operatives' deductive reasoning, combined with the risk of accidentally
  helping the opposing team or triggering the assassin, creates the core tension
  and strategic depth of Codenames.
`;
