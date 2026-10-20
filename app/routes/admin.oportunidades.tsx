import { useActionQuery } from "@agent-native/core/client/hooks";
import { useState } from "react";
import { Link } from "react-router";

import { ModalityTag, OpportunityStatusBadge } from "@/components/ufma/status-badges";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate, OPP_STATUS_LABEL } from "@/lib/ufma";

export function meta() {
  return [{ title: "Todas as oportunidades — UFMA" }];
}

const FILTERS = ["todas", "aberta", "pendente", "encerrada"] as const;

export default function AdminOpportunitiesRoute() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("todas");
  const { data: opportunities, isLoading } = useActionQuery(
    "list-opportunities",
    filter === "todas" ? {} : { status: filter },
  );

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <h1 className="text-2xl font-bold text-foreground">Oportunidades</h1>
      <p className="mt-1 text-muted-foreground">Visão global de todas as vagas da plataforma.</p>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filtrar por status">
        {FILTERS.map((f) => (
          <Button
            key={f}
            variant={filter === f ? "default" : "outline"}
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
          >
            {f === "todas" ? "Todas" : OPP_STATUS_LABEL[f]}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <p className="mt-8 text-muted-foreground">Carregando...</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-card">
          <Table>
            <caption className="sr-only">Oportunidades da plataforma</caption>
            <TableHeader>
              <TableRow>
                <TableHead>Título</TableHead>
                <TableHead>Instituição</TableHead>
                <TableHead>Modalidade</TableHead>
                <TableHead>Prazo</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Gerenciar</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(opportunities ?? []).map((opp) => (
                <TableRow key={opp.id}>
                  <TableCell className="font-semibold text-foreground">{opp.title}</TableCell>
                  <TableCell>{opp.institution}</TableCell>
                  <TableCell><ModalityTag modality={opp.modality} /></TableCell>
                  <TableCell>{formatDate(opp.deadline)}</TableCell>
                  <TableCell><OpportunityStatusBadge status={opp.status} /></TableCell>
                  <TableCell>
                    <Button asChild size="sm" variant="outline">
                      <Link to={`/recrutador/oportunidades/${opp.id}`}>Gerenciar</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
