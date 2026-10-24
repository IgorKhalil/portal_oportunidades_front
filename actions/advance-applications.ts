import { defineAction, fail } from "@agent-native/core/action";
import { getRequestUserEmail } from "@agent-native/core/server/request-context";
import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description:
    "Advance selected candidates to the next stage. Other candidates still waiting in the same stage are marked reprovado.",
  schema: z.object({
    opportunityId: z.string(),
    applicationIds: z.array(z.string()).min(1),
  }),
  run: async ({ opportunityId, applicationIds }) => {
    if (!getRequestUserEmail()) fail("Not authenticated", { statusCode: 401 });
    const db = getDb();
    const all = await db
      .select()
      .from(schema.applications)
      .where(eq(schema.applications.opportunityId, opportunityId));
    const selected = all.filter((a) => applicationIds.includes(a.id));
    if (selected.length === 0) fail("No candidates selected", { statusCode: 400 });

    const stageIndex = selected[0].stageIndex;
    const stages = await db
      .select()
      .from(schema.opportunityStages)
      .where(eq(schema.opportunityStages.opportunityId, opportunityId));
    const isLast = stageIndex + 1 >= stages.length;
    const nextStatus = isLast ? "aprovado" : "em_entrevista";

    await db
      .update(schema.applications)
      .set({ stageIndex: isLast ? stageIndex : stageIndex + 1, status: nextStatus })
      .where(inArray(schema.applications.id, selected.map((a) => a.id)));

    const notAnalyzed = all.filter(
      (a) =>
        !applicationIds.includes(a.id) &&
        a.stageIndex === stageIndex &&
        a.status !== "reprovado" &&
        a.status !== "aprovado",
    );
    if (notAnalyzed.length) {
      await db
        .update(schema.applications)
        .set({ status: "reprovado" })
        .where(
          and(
            eq(schema.applications.opportunityId, opportunityId),
            inArray(schema.applications.id, notAnalyzed.map((a) => a.id)),
          ),
        );
    }
    return { advanced: selected.length, rejected: notAnalyzed.length };
  },
});
