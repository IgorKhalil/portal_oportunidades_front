import { useCancelApplication, useStudentApplications } from "@/hooks/use-portal-data";
import { useState } from "react";
import { Link } from "react-router";

import { ApplicationStatusBadge } from "@/components/ufma/status-badges";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/ufma";

export function meta() {
  return [{ title: "Minhas candidaturas — UFMA" }];
}

export default function MyApplicationsRoute() {
  const [page, setPage] = useState(0);
  const query = useStudentApplications(page);
  const applications = query.data?.items ?? [];
  const isLoading = query.isPending;
  const cancel = useCancelApplication();

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <h1 className="text-2xl font-bold text-foreground">Acompanhamento de candidaturas</h1>
      <p className="mt-1 text-muted-foreground">Veja em qual etapa está cada vaga em que você se candidatou.</p>
      <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Vaga</TableHead>
              <TableHead>Instituição</TableHead>
              <TableHead>Enviada em</TableHead>
              <TableHead>Status</TableHead>
              <TableHead><span className="sr-only">Ações</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {applications.map((app) => {
              return (
                <TableRow key={app.id}>
                  <TableCell className="font-medium">{app.opportunity?.title ?? "Oportunidade"}</TableCell>
                  <TableCell>{app.opportunity?.location ?? "-"}</TableCell>
                  <TableCell>{formatDate(app.createdAt)}</TableCell>
                  <TableCell><ApplicationStatusBadge status={app.status} /></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button asChild variant="ghost" size="sm"><Link to={`/aluno/candidatura/${app.id}`}>Ver processo</Link></Button>
                      <Button variant="outline" size="sm" disabled={cancel.isPending || ["aprovado", "reprovado", "cancelada"].includes(app.status)} onClick={() => cancel.mutate(Number(app.id))}>Cancelar</Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        {query.isError ? <p role="alert" className="p-4 text-sm text-destructive">{query.error.message}</p> : null}
        {!isLoading && applications.length === 0 ? (
          <p className="p-8 text-center text-muted-foreground">Você ainda não se candidatou a nenhuma vaga.</p>
        ) : null}
      </div>
      {cancel.isError ? <p role="alert" className="mt-3 text-sm text-destructive">{cancel.error.message}</p> : null}
      <div className="mt-4 flex gap-2">
        <Button variant="outline" disabled={page === 0 || isLoading} onClick={() => setPage((current) => current - 1)}>Página anterior</Button>
        <Button variant="outline" disabled={!query.data?.hasNext || isLoading} onClick={() => setPage((current) => current + 1)}>Próxima página</Button>
      </div>
    </div>
  );
}
