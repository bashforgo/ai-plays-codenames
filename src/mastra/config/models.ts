import { createOpenRouter } from "@openrouter/ai-sdk-provider";

const openRouter = createOpenRouter();

export const teamBlueModel = openRouter("google/gemini-3-flash-preview");
export const teamRedModel = openRouter("openai/gpt-5-mini");
