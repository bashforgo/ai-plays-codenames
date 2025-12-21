import z from "zod";
import { Game } from "~/codenames/game";

export const GameWorkflowInputSchema = z.object({});

export const GameWorkflowStateSchema = z.object({
  game: z.instanceof(Game),
});

export const GameWorkflowOutputSchema = z.object({});

export const GameWorkflowSetupStepInputSchema = z.object({});
export const GameWorkflowSetupStepOutputSchema = z.object({});
