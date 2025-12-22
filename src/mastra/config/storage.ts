import { LibSQLStore } from "@mastra/libsql";
import { env } from "node:process";
import { throw_ } from "~/utilities/throw";

export const storage = new LibSQLStore({
  id: "Storage",
  url: env.MASTRA_DEFAULT_STORAGE_URL ?? throw_(),
});
