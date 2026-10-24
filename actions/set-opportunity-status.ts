import { defineAction, fail } from "@agent-native/core/action";
import { getRequestUserEmail } from "@agent-native/core/server/request-context";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description:
    "Set an opportunity status: aberta (approve/open), pendente (awaiting review), or encerrada (close registrations).",
  schema: z.object({
    id: z.string(),
    status: z.enum(["aberta", "pendente", "encerrada"]),
  }),
  run: async ({ id, status }) => {
    if (!getRequestUserEmail()) fail("Not authenticated", { statusCode: 401 });
    const [row] = await getDb()
      .update(schema.opportunities)
      .set({ status })
      .where(eq(schema.opportunities.id, id))
      .returning();
    if (!row) fail("Opportunity not found", { statusCode: 404 });
    return row;
  },
});
