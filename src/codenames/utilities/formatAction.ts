import { Action, ActionType, EndTurnReason } from "~/codenames/game";

export const formatAction = (action: Action) => {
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
