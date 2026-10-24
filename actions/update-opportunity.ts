import { defineAction, fail } from "@agent-native/core/action";
import { getRequestUserEmail } from "@agent-native/core/server/request-context";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description:
    "Update an opportunity's details. Status and selection stages are not changed here.",
  schema: z.object({
    id: z.string().min(1),
    title: z.string().min(1),
    institution: z.string().min(1),
    modality: z.string().min(1),
    area: z.string().min(1),
    location: z.string().min(1),
    deadline: z.string().min(1).describe("ISO date YYYY-MM-DD"),
    slots: z.number().int().min(1),
    compensation: z.string().optional(),
    description: z.string().optional(),
    requirements: z.string().optional(),
  }),
  run: async ({ id, ...fields }) => {
    if (!getRequestUserEmail()) fail("Not authenticated", { statusCode: 401 });
    const [row] = await getDb()
      .update(schema.opportunities)
      .set({ ...fields, title: fields.title.trim() })
      .where(eq(schema.opportunities.id, id))
      .returning();
    if (!row) fail("Opportunity not found", { statusCode: 404 });
    return row;
  },
});
