import { defineAction, fail } from "@agent-native/core/action";
import { getRequestUserEmail } from "@agent-native/core/server/request-context";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description: "Apply to an open opportunity as the signed-in student.",
  schema: z.object({
    opportunityId: z.string(),
    candidateName: z.string().min(1),
    course: z.string().optional(),
  }),
  run: async ({ opportunityId, candidateName, course }) => {
    const email = getRequestUserEmail();
    if (!email) fail("Not authenticated", { statusCode: 401 });
    const [row] = await getDb()
      .insert(schema.applications)
      .values({
        id: crypto.randomUUID(),
        opportunityId,
        candidateName: candidateName.trim(),
        candidateEmail: email,
        course: course ?? "",
      })
      .returning();
    return row;
  },
});
