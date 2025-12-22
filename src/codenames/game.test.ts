import { Prng, randomSeeded, sample } from "@std/random";
import { env } from "node:process";
import { beforeEach, describe, expect, it } from "vitest";
import {
  ActionType,
  Color,
  EndTurnReason,
  Game,
  GamePhase,
  Team,
} from "~/codenames/game";
import { throw_ } from "~/utilities/throw";

describe("Game", () => {
  let prng: Prng;
  let game: Game;

  beforeEach(() => {
    prng = randomSeeded(1n);
    game = Game.create({ prng });
  });

  it("initializes correctly", () => {
    expect(game.cards.map((card) => [card.color, card.word])).toEqual([
      [Color.Blue, "France"],
      [Color.Red, "Pupil"],
      [Color.Assassin, "Bat"],
      [Color.Red, "Sub"],
      [Color.Red, "Microscope"],
      [Color.Red, "Bomb"],
      [Color.Blue, "Yard"],
      [Color.Blue, "Fly"],
      [Color.Bystander, "Mine"],
      [Color.Blue, "Swing"],
      [Color.Bystander, "Foot"],
      [Color.Blue, "Washer"],
      [Color.Bystander, "Staff"],
      [Color.Red, "Spike"],
      [Color.Bystander, "Embassy"],
      [Color.Bystander, "Olympus"],
      [Color.Blue, "Compound"],
      [Color.Blue, "Van"],
      [Color.Red, "Disease"],
      [Color.Bystander, "Helicopter"],
      [Color.Blue, "Laser"],
      [Color.Blue, "Gas"],
      [Color.Red, "Nurse"],
      [Color.Red, "Horseshoe"],
      [Color.Bystander, "Dog"],
    ]);
    expect(game.cards).not.toContain(
      expect.objectContaining({ revealed: true }),
    );
    expect(game.currentTeam).toBe(Team.Blue);
    expect(game.currentPhase).toBe(GamePhase.Spymaster);
    expect(game.winner).toBeUndefined();
    expect(game.actionHistory).toHaveLength(0);
  });

  describe("Spymaster phase", () => {
    describe("Clue action", () => {
      beforeEach(() => {
        game = game.takeAction({
          type: ActionType.Clue,
          clue: "test",
          number: 2,
        });
      });

      it("transitions to Operative phase", () => {
        expect(game.currentPhase).toBe(GamePhase.Operative);
        expect(game.actionHistory).toHaveLength(1);
        expect(game.actionHistory).toContainEqual({
          team: Team.Blue,
          action: {
            type: ActionType.Clue,
            clue: "test",
            number: 2,
          },
        });
      });

      describe("Operative phase", () => {
        describe("Guess action - correct guess", () => {
          beforeEach(() => {
            game = game.takeAction({
              type: ActionType.Guess,
              word: "FRANCE",
            });
          });

          it("shows the correct operative view", () => {
            expect(
              game.operativeViewCards.map(({ color, word }) => [color, word]),
            ).toEqual([
              [Color.Blue, "France"],
              [null, "Pupil"],
              [null, "Bat"],
              [null, "Sub"],
              [null, "Microscope"],
              [null, "Bomb"],
              [null, "Yard"],
              [null, "Fly"],
              [null, "Mine"],
              [null, "Swing"],
              [null, "Foot"],
              [null, "Washer"],
              [null, "Staff"],
              [null, "Spike"],
              [null, "Embassy"],
              [null, "Olympus"],
              [null, "Compound"],
              [null, "Van"],
              [null, "Disease"],
              [null, "Helicopter"],
              [null, "Laser"],
              [null, "Gas"],
              [null, "Nurse"],
              [null, "Horseshoe"],
              [null, "Dog"],
            ]);
          });

          it("reveals the card and allows another guess", () => {
            expect(game.cards).toContainEqual({
              word: "France",
              color: Color.Blue,
              isRevealed: true,
            });
            expect(game.currentPhase).toBe(GamePhase.Operative);
            expect(game.actionHistory).toHaveLength(2);
            expect(game.actionHistory).toContainEqual({
              team: Team.Blue,
              action: {
                type: ActionType.Guess,
                word: "FRANCE",
              },
            });
          });

          describe("Second guess - correct guess", () => {
            beforeEach(() => {
              game = game.takeAction({
                type: ActionType.Guess,
                word: "Yard",
              });
            });

            it("reveals the card and allows another guess", () => {
              expect(game.cards).toContainEqual({
                word: "Yard",
                color: Color.Blue,
                isRevealed: true,
              });
              expect(game.currentPhase).toBe(GamePhase.Operative);
              expect(game.actionHistory).toHaveLength(3);
              expect(game.actionHistory).toContainEqual({
                team: Team.Blue,
                action: {
                  type: ActionType.Guess,
                  word: "Yard",
                },
              });
            });

            describe("Third guess - correct guess", () => {
              beforeEach(() => {
                game = game.takeAction({
                  type: ActionType.Guess,
                  word: "Fly",
                });
              });

              it("shows the correct operative view", () => {
                expect(
                  game.operativeViewCards.map(({ color, word }) => [
                    color,
                    word,
                  ]),
                ).toEqual([
                  [Color.Blue, "France"],
                  [null, "Pupil"],
                  [null, "Bat"],
                  [null, "Sub"],
                  [null, "Microscope"],
                  [null, "Bomb"],
                  [Color.Blue, "Yard"],
                  [Color.Blue, "Fly"],
                  [null, "Mine"],
                  [null, "Swing"],
                  [null, "Foot"],
                  [null, "Washer"],
                  [null, "Staff"],
                  [null, "Spike"],
                  [null, "Embassy"],
                  [null, "Olympus"],
                  [null, "Compound"],
                  [null, "Van"],
                  [null, "Disease"],
                  [null, "Helicopter"],
                  [null, "Laser"],
                  [null, "Gas"],
                  [null, "Nurse"],
                  [null, "Horseshoe"],
                  [null, "Dog"],
                ]);
              });

              it("reveals the card and ends the turn", () => {
                expect(game.cards).toContainEqual({
                  word: "Fly",
                  color: Color.Blue,
                  isRevealed: true,
                });
                expect(game.currentTeam).toBe(Team.Red);
                expect(game.currentPhase).toBe(GamePhase.Spymaster);
                expect(game.actionHistory).toHaveLength(5);
                expect(game.actionHistory).toContainEqual({
                  team: Team.Blue,
                  action: {
                    type: ActionType.Guess,
                    word: "Fly",
                  },
                });
                expect(game.actionHistory).toContainEqual({
                  team: Team.Blue,
                  action: {
                    type: ActionType.EndTurn,
                    reason: EndTurnReason.NoMoreGuesses,
                  },
                });
              });

              describe("Red team's turn", () => {
                beforeEach(() => {
                  game = game.takeAction({
                    type: ActionType.Clue,
                    clue: "test",
                    number: Infinity,
                  });
                });

                it("transitions to Red Operative phase", () => {
                  expect(game.currentTeam).toBe(Team.Red);
                  expect(game.currentPhase).toBe(GamePhase.Operative);
                  expect(game.actionHistory).toHaveLength(6);
                  expect(game.actionHistory).toContainEqual({
                    team: Team.Red,
                    action: {
                      type: ActionType.Clue,
                      clue: "test",
                      number: Infinity,
                    },
                  });
                });

                describe("Guess actions - win", () => {
                  beforeEach(() => {
                    for (const { word } of game.cards.filter(
                      (card) => card.color === Color.Red,
                    )) {
                      game = game.takeAction({
                        type: ActionType.Guess,
                        word,
                      });
                    }
                  });

                  it("declares Red as the winner", () => {
                    expect(game.winner).toBe(Team.Red);
                    expect(game.actionHistory).toHaveLength(14);
                  });
                });

                describe("Guess action - loss", () => {
                  beforeEach(() => {
                    game = game.takeAction({
                      type: ActionType.Guess,
                      word: "Bat",
                    });
                  });

                  it("declares Blue as the winner", () => {
                    expect(game.winner).toBe(Team.Blue);
                    expect(game.actionHistory).toHaveLength(7);
                    expect(game.actionHistory).toContainEqual({
                      team: Team.Red,
                      action: {
                        type: ActionType.Guess,
                        word: "Bat",
                      },
                    });
                  });
                });
              });
            });
          });
        });

        describe("Guess action - incorrect guess - bystander card", () => {
          beforeEach(() => {
            game = game.takeAction({
              type: ActionType.Guess,
              word: "mine",
            });
          });

          it("shows the correct operative view", () => {
            expect(
              game.operativeViewCards.map(({ color, word }) => [color, word]),
            ).toEqual([
              [null, "France"],
              [null, "Pupil"],
              [null, "Bat"],
              [null, "Sub"],
              [null, "Microscope"],
              [null, "Bomb"],
              [null, "Yard"],
              [null, "Fly"],
              [Color.Bystander, "Mine"],
              [null, "Swing"],
              [null, "Foot"],
              [null, "Washer"],
              [null, "Staff"],
              [null, "Spike"],
              [null, "Embassy"],
              [null, "Olympus"],
              [null, "Compound"],
              [null, "Van"],
              [null, "Disease"],
              [null, "Helicopter"],
              [null, "Laser"],
              [null, "Gas"],
              [null, "Nurse"],
              [null, "Horseshoe"],
              [null, "Dog"],
            ]);
          });

          it("reveals the card and ends the turn", () => {
            expect(game.cards).toContainEqual({
              word: "Mine",
              color: Color.Bystander,
              isRevealed: true,
            });
            expect(game.currentTeam).toBe(Team.Red);
            expect(game.currentPhase).toBe(GamePhase.Spymaster);
            expect(game.actionHistory).toHaveLength(3);
            expect(game.actionHistory).toContainEqual({
              team: Team.Blue,
              action: {
                type: ActionType.Guess,
                word: "mine",
              },
            });
            expect(game.actionHistory).toContainEqual({
              team: Team.Blue,
              action: {
                type: ActionType.EndTurn,
                reason: EndTurnReason.IncorrectGuess,
              },
            });
          });
        });

        describe("Guess action - incorrect guess - opponent's card", () => {
          beforeEach(() => {
            game = game.takeAction({
              type: ActionType.Guess,
              word: "Pupil",
            });
          });

          it("reveals the card and ends the turn", () => {
            expect(game.cards).toContainEqual({
              word: "Pupil",
              color: Color.Red,
              isRevealed: true,
            });
            expect(game.currentTeam).toBe(Team.Red);
            expect(game.currentPhase).toBe(GamePhase.Spymaster);
            expect(game.actionHistory).toHaveLength(3);
            expect(game.actionHistory).toContainEqual({
              team: Team.Blue,
              action: {
                type: ActionType.Guess,
                word: "Pupil",
              },
            });
            expect(game.actionHistory).toContainEqual({
              team: Team.Blue,
              action: {
                type: ActionType.EndTurn,
                reason: EndTurnReason.IncorrectGuess,
              },
            });
          });
        });

        describe("Guess action - incorrect guess - assassin card", () => {
          beforeEach(() => {
            game = game.takeAction({
              type: ActionType.Guess,
              word: "bat",
            });
          });

          it("reveals the card and ends the game", () => {
            expect(game.cards).toContainEqual({
              word: "Bat",
              color: Color.Assassin,
              isRevealed: true,
            });
            expect(game.winner).toBe(Team.Red);
            expect(game.actionHistory).toHaveLength(2);
            expect(game.actionHistory).toContainEqual({
              team: Team.Blue,
              action: {
                type: ActionType.Guess,
                word: "bat",
              },
            });
          });

          describe("No further actions allowed", () => {
            it("rejects Clue action", () => {
              expect(() => {
                game.takeAction({
                  type: ActionType.Clue,
                  clue: "another",
                  number: 1,
                });
              }).toThrow();
            });

            it("rejects Guess action", () => {
              expect(() => {
                game.takeAction({
                  type: ActionType.Guess,
                  word: "FRANCE",
                });
              }).toThrow();
            });

            it("rejects EndTurn action", () => {
              expect(() => {
                game.takeAction({
                  type: ActionType.EndTurn,
                  reason: EndTurnReason.Voluntary,
                });
              }).toThrow();
            });
          });
        });

        describe("End turn action", () => {
          beforeEach(() => {
            game = game.takeAction({
              type: ActionType.EndTurn,
              reason: EndTurnReason.Voluntary,
            });
          });

          it("ends the turn", () => {
            expect(game.currentTeam).toBe(Team.Red);
            expect(game.currentPhase).toBe(GamePhase.Spymaster);
            expect(game.actionHistory).toHaveLength(2);
            expect(game.actionHistory).toContainEqual({
              team: Team.Blue,
              action: {
                type: ActionType.EndTurn,
                reason: EndTurnReason.Voluntary,
              },
            });
          });
        });

        describe("Invalid actions", () => {
          it("rejects Clue action", () => {
            expect(() => {
              game.takeAction({
                type: ActionType.Clue,
                clue: "another",
                number: 1,
              });
            }).toThrow();
          });
        });
      });
    });

    describe("Invalid actions", () => {
      it("rejects Guess action", () => {
        expect(() => {
          game.takeAction({
            type: ActionType.Guess,
            word: game.cards[0].word,
          });
        }).toThrow();
      });

      it("rejects EndTurn action", () => {
        expect(() => {
          game.takeAction({
            type: ActionType.EndTurn,
            reason: EndTurnReason.Voluntary,
          });
        }).toThrow();
      });
    });
  });
});

const shouldFuzz = env.FUZZ === String(true);

describe.runIf(shouldFuzz)("Game fuzz test", () => {
  const BUDGET = shouldFuzz ? 1_000 : 0;

  const rollout = (seed: bigint) => {
    const prng = randomSeeded(seed);
    let game = Game.create({ prng });

    try {
      while (game.winner == null) {
        switch (game.currentPhase) {
          case GamePhase.Spymaster: {
            game = game.takeAction({
              type: ActionType.Clue,
              clue: "fuzz",
              number: 2,
            });
            break;
          }
          case GamePhase.Operative: {
            const shouldEndTurn = prng() < 0.3;
            if (shouldEndTurn) {
              game = game.takeAction({
                type: ActionType.EndTurn,
                reason: EndTurnReason.Voluntary,
              });
              break;
            }

            const { word } =
              sample(
                game.cards.filter((card) => !card.isRevealed),
                { prng },
              ) ?? throw_();
            game = game.takeAction({
              type: ActionType.Guess,
              word,
            });
            break;
          }
        }
      }
    } catch (error) {
      console.error("Rollout failed with seed:", seed);
      for (const [key, value] of Object.entries(game)) {
        console.error(`${key}:`, value);
      }
      throw error;
    }
  };

  const baseSeed = Date.now();
  it.concurrent.each(Array.from({ length: BUDGET }, (_, i) => baseSeed + i))(
    "rollout %d",
    (seed) => {
      rollout(BigInt(seed));
    },
  );
});
