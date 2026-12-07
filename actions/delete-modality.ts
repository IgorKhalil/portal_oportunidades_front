import { defineAction, fail } from "@agent-native/core/action";
import { getRequestUserEmail } from "@agent-native/core/server/request-context";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
    description: "Deleta uma oportunidade",
    schema: z.object({ id: z.string() }),
    run: async ({ id }) => {
        if (!getRequestUserEmail()) fail("Falha na autenticação", { statusCode: 401 });
        const db = getDb();
        const [current] = await db
            .select()
            .from(schema.modalities)
            .where(eq(schema.modalities.id, id));
        if (!current) fail("Modalidade não encontrada", { statusCode: 404 });

        const inUse = await db
            .select({ id: schema.opportunities.id })
            .from(schema.opportunities)
            .where(eq(schema.opportunities.modality, current.name));
        if (inUse.length > 0) {
            fail(`Modalidade em uso por ${inUse.length} oportunidade(s)`, { statusCode: 409 });
        }

        await db.delete(schema.modalities).where(eq(schema.modalities.id, id));
        return { id };
    },
});