import { defineAction } from "@agent-native/core/action";
import { getDb, schema } from "../server/db.js";

export default defineAction({
  description: "List the recruiters, professors, academic leagues, and UFMA sectors the student follows.",
  http: { method: "GET" },
  run: async () => getDb().select().from(schema.followedOrganizations),
});
