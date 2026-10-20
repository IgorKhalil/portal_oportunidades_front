import { defineAction, fail } from "@agent-native/core/action";
import { getRequestUserEmail } from "@agent-native/core/server/request-context";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description:
    "Create an opportunity with its custom selection stages. Starts as pendente until an administrator approves it.",
  schema: z.object({
    title: z.string().min(1),
    institution: z.string().min(1),
    recruiter: z.string().min(1),
    modality: z.string().min(1),
    area: z.string().min(1),
    location: z.string().min(1),
    deadline: z.string().min(1).describe("ISO date YYYY-MM-DD"),
    slots: z.number().int().min(1),
    compensation: z.string().optional(),
    description: z.string().optional(),
    requirements: z.string().optional(),
    stages: z.array(z.string().min(1)).min(1),
  }),
  run: async ({ stages, ...fields }) => {
    if (!getRequestUserEmail()) fail("Not authenticated", { statusCode: 401 });
    const db = getDb();
    const id = crypto.randomUUID();
    const [row] = await db
      .insert(schema.opportunities)
      .values({ id, ...fields, title: fields.title.trim() })
      .returning();
    await db.insert(schema.opportunityStages).values(
      stages.map((name, position) => ({
        id: crypto.randomUUID(),
        opportunityId: id,
        position,
        name: name.trim(),
      })),
    );
    return row;
  },
});
