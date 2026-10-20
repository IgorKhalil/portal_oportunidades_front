import { defineAction } from "@agent-native/core/action";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description:
    "List applications, optionally for one opportunity or one candidate email.",
  schema: z.object({
    opportunityId: z.string().optional(),
    candidateEmail: z.string().optional(),
  }),
  http: { method: "GET" },
  run: async ({ opportunityId, candidateEmail }) => {
    const conditions = [
      opportunityId
        ? eq(schema.applications.opportunityId, opportunityId)
        : undefined,
      candidateEmail
        ? eq(schema.applications.candidateEmail, candidateEmail)
        : undefined,
    ].filter((c) => c !== undefined);
    return getDb()
      .select()
      .from(schema.applications)
      .where(conditions.length ? and(...conditions) : undefined);
  },
});
