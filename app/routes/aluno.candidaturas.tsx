import { useActionQuery } from "@agent-native/core/client/hooks";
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
  const { data: students } = useActionQuery("list-profiles", { role: "aluno" });
  const student = students?.[0];
  const { data: applications = [], isLoading } = useActionQuery(
    "list-applications",
    { candidateEmail: student?.email ?? "" },
    { enabled: Boolean(student) },
  );
  const { data: opportunities = [] } = useActionQuery("list-opportunities", {});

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
              const opp = opportunities.find((o) => o.id === app.opportunityId);
              return (
                <TableRow key={app.id}>
                  <TableCell className="font-medium">{opp?.title ?? "Vaga removida"}</TableCell>
                  <TableCell>{opp?.institution ?? "-"}</TableCell>
                  <TableCell>{formatDate(app.createdAt)}</TableCell>
                  <TableCell><ApplicationStatusBadge status={app.status} /></TableCell>
                  <TableCell className="text-right">
                    <Button asChild variant="ghost" size="sm">
                      <Link to={`/aluno/candidatura/${app.id}`}>Ver processo</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        {!isLoading && applications.length === 0 ? (
          <p className="p-8 text-center text-muted-foreground">Você ainda não se candidatou a nenhuma vaga.</p>
        ) : null}
      </div>
    </div>
  );
}
