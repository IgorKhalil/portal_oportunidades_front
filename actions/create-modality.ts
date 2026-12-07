import { defineAction, fail } from "@agent-native/core/action";
import { getRequestUserEmail } from "@agent-native/core/server/request-context";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
    description: "Cria uma modalidade. Nomes devem ser únicos.",
    schema: z.object({ name: z.string().trim().min(1) }),
    run: async ({ name }) => {
        if (!getRequestUserEmail()) fail("Falha na autenticação", { statusCode: 401 });
        const db = getDb();
        const [exists] = await db
            .select()
            .from(schema.modalities)
            .where(eq(schema.modalities.name, name));
        if (exists) fail("Já existe uma modalidade com esse nome", { statusCode: 409 });

        const row = { id: crypto.randomUUID(), name };
        await db.insert(schema.modalities).values(row);
        return row;
    },
});