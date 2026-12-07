import { defineAction } from "@agent-native/core/action";
import { asc } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
    description: "Faz uma lista de modalidades ordenada por nome",
    schema: z.object({}),
    run: async () => {
        const db = getDb();
        return db.select().from(schema.modalities).orderBy(asc(schema.modalities.name));
    },
});