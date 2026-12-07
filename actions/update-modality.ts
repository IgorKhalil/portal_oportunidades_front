import { defineAction, fail } from "@agent-native/core/action";
import { getRequestUserEmail } from "@agent-native/core/server/request-context";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
    description:
        "Renomeia uma modalidade e altera suas menções",
    schema: z.object({ id: z.string(), name: z.string().trim().min(1) }),
    run: async ({ id, name }) => {
        if (!getRequestUserEmail()) fail("Falha na autenticação", { statusCode: 401 });
        const db = getDb();
        const [current] = await db
            .select()
            .from(schema.modalities)
            .where(eq(schema.modalities.id, id));
        if (!current) fail("Modalidade não encontrada", { statusCode: 404 });

        const [duplicate] = await db
            .select()
            .from(schema.modalities)
            .where(eq(schema.modalities.name, name));
        if (duplicate && duplicate.id !== id) {
            fail("Já existe uma modalidade com esse nome", { statusCode: 409 });
        }

        await db.update(schema.modalities).set({ name }).where(eq(schema.modalities.id, id));
        await db
            .update(schema.opportunities)
            .set({ modality: name })
            .where(eq(schema.opportunities.modality, current.name));
        return { id, name };
    },
});