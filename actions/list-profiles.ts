import { defineAction } from "@agent-native/core/action";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description: "List user profiles (students, recruiters, administrators), optionally by role.",
  schema: z.object({
    role: z.enum(["aluno", "recrutador", "administrador"]).optional(),
  }),
  http: { method: "GET" },
  run: async ({ role }) => {
    const db = getDb();
    return role
      ? db.select().from(schema.profiles).where(eq(schema.profiles.role, role))
      : db.select().from(schema.profiles);
  },
});
