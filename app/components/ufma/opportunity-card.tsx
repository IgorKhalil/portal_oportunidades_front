import { IconCalendarEvent, IconMapPin } from "@tabler/icons-react";
import { Link } from "react-router";

import { Badge } from "@/components/ui/badge";
import { type OpportunityRow, formatDate, daysUntil } from "@/lib/ufma";

import { ModalityTag } from "./status-badges";

export function OpportunityCard({ opp }: { opp: OpportunityRow }) {
  const days = daysUntil(opp.deadline);
  return (
    <article className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <ModalityTag modality={opp.modality} />
        <Badge variant="outline">
          {opp.slots} {opp.slots === 1 ? "vaga" : "vagas"}
        </Badge>
      </div>
      <div>
        <h3 className="text-lg font-semibold leading-snug text-foreground">
          {opp.title}
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {opp.institution} · {opp.recruiter}
        </p>
      </div>
      <ul className="grid gap-2 text-sm text-foreground">
        <li className="flex items-center gap-2">
          <IconMapPin size={16} aria-hidden="true" />
          {opp.location}
        </li>
        <li className="flex items-center gap-2">
          <IconCalendarEvent size={16} aria-hidden="true" />
          Inscrições até {formatDate(opp.deadline)}
          {days >= 0 && days <= 7 ? (
            <span className="font-semibold text-[hsl(var(--ufma-crimson))]">
              ({days === 0 ? "último dia" : `faltam ${days} dias`})
            </span>
          ) : null}
        </li>
      </ul>
      <Link
        to={`/oportunidades/${opp.id}`}
        className="mt-auto inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
      >
        Ver Detalhes
      </Link>
    </article>
  );
}
