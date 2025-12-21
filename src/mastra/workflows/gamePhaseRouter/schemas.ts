import z from "zod";
import { Game } from "~/codenames/game";

export const GamePhaseRouterInputSchema = z.object({});

export const GamePhaseRouterStateSchema = z.object({
  game: z.instanceof(Game),
});

export const GamePhaseRouterOutputSchema = z.object({});
