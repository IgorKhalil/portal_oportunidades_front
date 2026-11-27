import { useCloseOpportunity, useOwnedOpportunities, usePublishOpportunity } from "@/hooks/use-portal-data";
import { IconArrowsSort } from "@tabler/icons-react";
import { useMemo, useState } from "react";
import { Link } from "react-router";

import { OpportunityStatusBadge, ModalityTag } from "@/components/ufma/status-badges";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { daysUntil, formatDate, type OpportunityRow } from "@/lib/ufma";

export function meta() {
  return [{ title: "Minhas oportunidades — UFMA" }];
}

type SortKey = "title" | "deadline" | "status";

export default function RecruiterOpportunitiesRoute() {
  const { data: opportunities, isPending: isLoading, isError, error } = useOwnedOpportunities();
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "deadline", dir: 1 });
  const close = useCloseOpportunity();
  const publish = usePublishOpportunity();

  const rows = useMemo(() => {
    const list = [...(opportunities ?? [])];
    list.sort((a, b) => {
      const av = a[sort.key];
      const bv = b[sort.key];
      return String(av).localeCompare(String(bv), "pt-BR") * sort.dir;
    });
    return list;
  }, [opportunities, sort]);

  const sortBy = (key: SortKey) =>
    setSort((current) =>
      current.key === key ? { key, dir: current.dir === 1 ? -1 : 1 } : { key, dir: 1 },
    );

  const ariaSort = (key: SortKey) =>
    sort.key === key ? (sort.dir === 1 ? "ascending" : "descending") : "none";

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Minhas oportunidades</h1>
          <p className="mt-1 text-muted-foreground">Acompanhe as vagas, encerre inscrições e veja os candidatos.</p>
        </div>
        <Button asChild>
          <Link to="/recrutador/nova">Nova oportunidade</Link>
        </Button>
      </div>

      {isLoading ? (
        <p className="mt-8 text-muted-foreground">Carregando...</p>
      ) : isError ? (
        <p role="alert" className="mt-8 text-destructive">{error.message}</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-card">
          <Table>
            <caption className="sr-only">Oportunidades cadastradas, ordenáveis pelos cabeçalhos</caption>
            <TableHeader>
              <TableRow>
                <TableHead aria-sort={ariaSort("title")}>
                  <button type="button" className="flex items-center gap-1 font-semibold" onClick={() => sortBy("title")}>
                    Título <IconArrowsSort size={14} aria-hidden />
                  </button>
                </TableHead>
                <TableHead>Modalidade</TableHead>
                <TableHead aria-sort={ariaSort("deadline")}>
                  <button type="button" className="flex items-center gap-1 font-semibold" onClick={() => sortBy("deadline")}>
                    Prazo <IconArrowsSort size={14} aria-hidden />
                  </button>
                </TableHead>
                <TableHead aria-sort={ariaSort("status")}>
                  <button type="button" className="flex items-center gap-1 font-semibold" onClick={() => sortBy("status")}>
                    Status <IconArrowsSort size={14} aria-hidden />
                  </button>
                </TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((opp: OpportunityRow) => (
                <TableRow key={opp.id}>
                  <TableCell className="font-semibold text-foreground">{opp.title}</TableCell>
                  <TableCell><ModalityTag modality={opp.modality} /></TableCell>
                  <TableCell>
                    {formatDate(opp.deadline)}
                    <span className="block text-xs text-muted-foreground">
                      {daysUntil(opp.deadline) >= 0 ? `${daysUntil(opp.deadline)} dias restantes` : "Prazo encerrado"}
                    </span>
                  </TableCell>
                  <TableCell><OpportunityStatusBadge status={opp.status} /></TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-2">
                      {opp.status === "rascunho" ? <>
                        <Button asChild variant="outline" size="sm"><Link to={`/recrutador/oportunidades/${opp.id}/editar`}>Editar</Link></Button>
                        <Button size="sm" disabled={publish.isPending} onClick={() => publish.mutate(Number(opp.id))}>Publicar</Button>
                      </> : <Button variant="outline" size="sm" disabled={opp.status !== "aberta" || close.isPending} onClick={() => close.mutate(Number(opp.id))}>Encerrar inscrições</Button>}
                      <Button asChild size="sm">
                        <Link to={`/recrutador/oportunidades/${opp.id}`}>Ver candidatos</Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {close.isError ? <p role="alert" className="mt-4 text-sm text-[hsl(var(--ufma-crimson))]">{close.error.message}</p> : null}
      {publish.isError ? <p role="alert" className="mt-4 text-sm text-[hsl(var(--ufma-crimson))]">{publish.error.message}</p> : null}
    </div>
  );
}
