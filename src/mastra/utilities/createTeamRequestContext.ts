import { RequestContext } from "@mastra/core/request-context";
import { Team } from "~/codenames/game";

export const createTeamRequestContext = (team: Team) =>
  new RequestContext([["team", team]]);
