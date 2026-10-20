import { defineAction } from "@agent-native/core/action";
import { z } from "zod";

import { getDb, schema } from "../server/db.js";

export default defineAction({
  description:
    "List opportunities with their selection stages. Optionally filter by modality, status, or text.",
  schema: z.object({
    modality: z.string().optional().describe("Modality, e.g. Estágio, IC"),
    status: z.string().optional().describe("aberta, pendente, or encerrada"),
    search: z.string().optional().describe("Text matched against title, institution, area"),
  }),
  http: { method: "GET" },
  run: async ({ modality, status, search }) => {
    const db = getDb();
    const rows = await db.select().from(schema.opportunities);
    const stages = await db.select().from(schema.opportunityStages);
    const term = search?.trim().toLowerCase();
    return rows
      .filter((o) => !modality || o.modality === modality)
      .filter((o) => !status || o.status === status)
      .filter(
        (o) =>
          !term ||
          `${o.title} ${o.institution} ${o.area}`.toLowerCase().includes(term),
      )
      .map((o) => ({
        ...o,
        stages: stages
          .filter((s) => s.opportunityId === o.id)
          .sort((a, b) => a.position - b.position),
      }));
  },
});
