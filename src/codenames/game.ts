import { zip } from "@std/collections";
import { Prng, shuffle } from "@std/random";
import { wordlist } from "~/codenames/wordlist";

const NUMBER_OF_CARDS = 25;
const NUMBER_OF_ASSASSINS = 1;
const NUMBER_OF_FIRST_TEAM_CARDS = 9;
const NUMBER_OF_SECOND_TEAM_CARDS = 8;
const NUMBER_OF_EXTRA_GUESSES_PER_CLUE = 1;

export enum Team {
  Blue = "Blue",
  Red = "Red",
}

export enum Color {
  Assassin = "Assassin",
  Blue = "Blue",
  Bystander = "Bystander",
  Red = "Red",
}

export interface Card {
  readonly word: string;
  readonly color: Color;
  readonly isRevealed: boolean;
}

export interface OperativeViewCard {
  readonly word: string;
  readonly color: Color | null;
}

export enum GamePhase {
  Spymaster = "Spymaster",
  Operative = "Operative",
}

export enum ActionType {
  Clue = "Clue",
  Guess = "Guess",
  EndTurn = "EndTurn",
}

export interface ClueAction {
  readonly type: ActionType.Clue;
  readonly clue: string;
  readonly number: number;
}

export interface GuessAction {
  readonly type: ActionType.Guess;
  readonly word: string;
}

export enum EndTurnReason {
  Voluntary = "Voluntary",
  IncorrectGuess = "IncorrectGuess",
  NoMoreGuesses = "NoMoreGuesses",
}

export interface EndTurnAction {
  readonly type: ActionType.EndTurn;
  readonly reason: EndTurnReason;
}

export type Action = ClueAction | GuessAction | EndTurnAction;

export interface ActionRecord<TAction extends Action = Action> {
  readonly team: Team;
  readonly action: TAction;
}

export interface GameState {
  readonly cards: readonly Card[];
  readonly currentTeam: Team;
  readonly currentPhase: GamePhase;
  readonly winner?: Team;
  readonly actionHistory: readonly ActionRecord[];
}

export interface CreateGameOptions {
  prng?: Prng;
}

export class Game {
  public readonly cards: readonly Card[];
  public readonly currentTeam: Team;
  public readonly currentPhase: GamePhase;
  public readonly actionHistory: readonly ActionRecord[];
  public readonly winner?: Team;

  public get operativeViewCards(): readonly OperativeViewCard[] {
    return this.cards.map(
      (card): OperativeViewCard => ({
        word: card.word,
        color: card.isRevealed ? card.color : null,
      }),
    );
  }

  public static create({ prng = Math.random }: CreateGameOptions = {}) {
    const [firstTeam, secondTeam] =
      prng() < 0.5 ? [Team.Blue, Team.Red] : [Team.Red, Team.Blue];
    const words = shuffle(wordlist, { prng }).slice(0, NUMBER_OF_CARDS);
    const colors = colorGenerator(Color[firstTeam], Color[secondTeam])
      .take(NUMBER_OF_CARDS)
      .toArray();
    const cards = shuffle(
      zip(words, colors).map(
        ([word, color]): Card => ({ word, color, isRevealed: false }),
      ),
      { prng },
    );

    return new Game(cards, firstTeam, GamePhase.Spymaster, []);

    function* colorGenerator(
      firstTeamColor: Color,
      secondTeamColor: Color,
    ): Generator<Color> {
      for (let i = 0; i < NUMBER_OF_ASSASSINS; i++) {
        yield Color.Assassin;
      }
      for (let i = 0; i < NUMBER_OF_FIRST_TEAM_CARDS; i++) {
        yield firstTeamColor;
      }
      for (let i = 0; i < NUMBER_OF_SECOND_TEAM_CARDS; i++) {
        yield secondTeamColor;
      }
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
      while (true) {
        yield Color.Bystander;
      }
    }
  }

  public constructor(
    cards: Game["cards"],
    currentTeam: Game["currentTeam"],
    currentPhase: Game["currentPhase"],
    actionHistory: Game["actionHistory"],
    winner?: Game["winner"],
  ) {
    this.cards = cards;
    this.currentTeam = currentTeam;
    this.currentPhase = currentPhase;
    this.actionHistory = actionHistory;
    this.winner = winner;
  }

  public takeAction(action: Action): Game {
    const { cards, currentTeam, currentPhase, winner, actionHistory } = this;
    if (winner != null) throw new Error("Game is already over");

    let nextCards: GameState["cards"] = cards;
    let nextTeam: GameState["currentTeam"] = currentTeam;
    let nextPhase: GameState["currentPhase"] = currentPhase;
    let nextWinner: GameState["winner"] = winner;
    const nextActionHistory: GameState["actionHistory"] = actionHistory.concat([
      { team: currentTeam, action },
    ]);

    const otherTeam = getOtherTeam(currentTeam);

    switch (currentPhase) {
      case GamePhase.Spymaster: {
        switch (action.type) {
          case ActionType.Clue: {
            return handleSpymasterClue();
          }

          default: {
            throw new Error("Invalid action for Spymaster phase");
          }
        }
      }

      case GamePhase.Operative: {
        switch (action.type) {
          case ActionType.Guess: {
            return handleOperativeGuess(action.word);
          }

          case ActionType.EndTurn: {
            return handleOperativeEndTurn();
          }

          default: {
            throw new Error("Invalid action for Operative phase");
          }
        }
      }
    }

    function next() {
      return new Game(
        nextCards,
        nextTeam,
        nextPhase,
        nextActionHistory,
        nextWinner,
      );
    }

    function handleSpymasterClue() {
      nextPhase = GamePhase.Operative;
      return next();
    }

    function handleOperativeGuess(guessedWord: string) {
      const guessedWordRegExp = new RegExp(`^${guessedWord}$`, "i");
      const cardIndex = cards.findIndex((card) =>
        guessedWordRegExp.test(card.word),
      );
      if (cardIndex === -1) throw new Error("Invalid word guessed");

      const card = cards[cardIndex];
      if (card.isRevealed) throw new Error("Card has already been revealed");

      const revealedCard: Card = { ...card, isRevealed: true };
      nextCards = cards.with(cardIndex, revealedCard);

      switch (revealedCard.color) {
        case Color[currentTeam]: {
          return handleCorrectGuess();
        }
        case Color.Bystander:
        case Color[otherTeam]: {
          return handleIncorrectGuess();
        }
        case Color.Assassin: {
          return endGame(otherTeam);
        }
      }

      throw new Error("Unreachable");

      function handleCorrectGuess() {
        const isWinningGuess = nextCards
          .filter((c) => c.color === Color[currentTeam])
          .every((c) => c.isRevealed);
        if (isWinningGuess) return endGame(currentTeam);

        const clueActionIndex = nextActionHistory.findLastIndex(
          (a) => a.action.type === ActionType.Clue,
        );
        if (clueActionIndex === -1) throw new Error("No clue found?");
        const [clueRecord, ...guessesSinceClue] = nextActionHistory.slice(
          clueActionIndex,
        ) as [ActionRecord<ClueAction>, ...ActionRecord<GuessAction>[]];
        if (clueRecord.team !== currentTeam) throw new Error("Wrong team?");
        const numberOfGuessesSinceClue = guessesSinceClue.length;
        const maxAllowedGuesses =
          clueRecord.action.number + NUMBER_OF_EXTRA_GUESSES_PER_CLUE;

        return numberOfGuessesSinceClue >= maxAllowedGuesses
          ? next().takeAction({
              type: ActionType.EndTurn,
              reason: EndTurnReason.NoMoreGuesses,
            })
          : next();
      }

      function handleIncorrectGuess() {
        const isLosingGuess = nextCards
          .filter((c) => c.color === Color[otherTeam])
          .every((c) => c.isRevealed);

        return isLosingGuess
          ? endGame(otherTeam)
          : next().takeAction({
              type: ActionType.EndTurn,
              reason: EndTurnReason.IncorrectGuess,
            });
      }

      function endGame(winner: Team) {
        nextWinner = winner;
        return next();
      }
    }

    function handleOperativeEndTurn() {
      nextPhase = GamePhase.Spymaster;
      nextTeam = otherTeam;
      return next();
    }
  }
}

export const getOtherTeam = (team: Team): Team =>
  team === Team.Blue ? Team.Red : Team.Blue;
