import { defineAction, fail } from "@agent-native/core/action";
import { getRequestUserEmail } from "@agent-native/core/server/request-context";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description:
    "Update a profile's personal, academic, or corporate fields. Role and status are changed by administrators.",
  schema: z.object({
    id: z.string(),
    name: z.string().min(1).optional(),
    phone: z.string().optional(),
    course: z.string().optional(),
    organization: z.string().optional(),
    sector: z.string().optional(),
    bio: z.string().optional(),
    skills: z.string().optional(),
    role: z.enum(["aluno", "recrutador", "administrador"]).optional(),
    status: z.enum(["ativo", "pendente", "suspenso"]).optional(),
  }),
  run: async ({ id, ...fields }) => {
    if (!getRequestUserEmail()) fail("Not authenticated", { statusCode: 401 });
    const patch = Object.fromEntries(
      Object.entries(fields).filter(([, v]) => v !== undefined),
    );
    const [row] = await getDb()
      .update(schema.profiles)
      .set(patch)
      .where(eq(schema.profiles.id, id))
      .returning();
    if (!row) fail("Profile not found", { statusCode: 404 });
    return row;
  },
});
