import { useApplicationStages, useApplicationStatusHistory, useConfigureApplicationStages, useOwnedOpportunities, useRecruiterApplications, useUpdateApplicationStatus } from "@/hooks/use-portal-data";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router";
import { ApplicationStatusBadge, ModalityTag } from "@/components/ufma/status-badges";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { OpportunityRow } from "@/lib/ufma";

function ApplicationWorkflowPanel({ opportunityId, applicationId }: { opportunityId: number; applicationId: number }) {
  const history = useApplicationStatusHistory(opportunityId, applicationId);
  const stages = useApplicationStages(opportunityId, applicationId);
  const configure = useConfigureApplicationStages(opportunityId, applicationId);
  const [stageNames, setStageNames] = useState("");
  useEffect(() => setStageNames((stages.data ?? []).map((stage) => stage.name).join("\n")), [stages.data]);
  function saveStages(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    configure.mutate(stageNames.split("\n").map((name) => name.trim()).filter(Boolean).map((name) => ({ name })));
  }
  const statusLabel: Record<string, string> = { SUBMITTED: "Enviada", UNDER_REVIEW: "Em análise", APPROVED: "Aprovada", REJECTED: "Reprovada", CANCELLED: "Cancelada" };
  return <section className="grid gap-6 rounded-lg border border-border bg-muted/30 p-4">
    <div>
      <h3 className="font-semibold">Histórico de status</h3>
      {history.isPending ? <p className="mt-2 text-sm text-muted-foreground">Carregando histórico...</p> : history.isError ? <p role="alert" className="mt-2 text-sm text-destructive">{history.error.message}</p> : !history.data?.length ? <p className="mt-2 text-sm text-muted-foreground">Ainda não há alterações de status.</p> : <ol className="mt-2 grid gap-2">{history.data.map((entry) => <li key={entry.id} className="text-sm"><span className="font-medium">{statusLabel[entry.newStatus] ?? entry.newStatus}</span><span className="text-muted-foreground"> · {new Date(entry.changedAt).toLocaleString("pt-BR")}</span></li>)}</ol>}
    </div>
    <div>
      <h3 className="font-semibold">Etapas seletivas</h3>
      {stages.isPending ? <p className="mt-2 text-sm text-muted-foreground">Carregando etapas...</p> : stages.isError ? <p role="alert" className="mt-2 text-sm text-destructive">{stages.error.message}</p> : <ol className="mt-2 grid list-inside list-decimal gap-1 text-sm">{(stages.data ?? []).map((stage) => <li key={stage.id}>{stage.name}</li>)}</ol>}
      <form onSubmit={saveStages} className="mt-3 grid gap-2">
        <Label htmlFor={`stages-${applicationId}`}>Editar etapas, uma por linha</Label>
        <Textarea id={`stages-${applicationId}`} rows={4} value={stageNames} onChange={(event) => setStageNames(event.target.value)} placeholder={"Análise curricular\nEntrevista"} />
        <Button type="submit" size="sm" className="w-fit" disabled={configure.isPending}>{configure.isPending ? "Salvando..." : "Salvar etapas"}</Button>
        {configure.isError ? <p role="alert" className="text-sm text-destructive">{configure.error.message}</p> : null}
      </form>
    </div>
  </section>;
}

export function meta() { return [{ title: "Candidaturas — UFMA" }]; }

export default function OpportunityApplicationsRoute() {
  const { id = "" } = useParams();
  const opportunityId = /^[1-9]\d*$/.test(id) ? Number(id) : 0;
  const [page, setPage] = useState(0);
  const opportunities = useOwnedOpportunities();
  const applications = useRecruiterApplications(opportunityId, page);
  const updateStatus = useUpdateApplicationStatus();
  const [workflowApplicationId, setWorkflowApplicationId] = useState<number | null>(null);
  const opportunity = (opportunities.data ?? []).find((row: OpportunityRow) => row.id === id);

  if (opportunities.isPending || applications.isPending) return <p className="p-10 text-muted-foreground">Carregando candidaturas...</p>;
  if (opportunities.isError) return <p role="alert" className="p-10 text-destructive">{opportunities.error.message}</p>;
  if (!opportunity) return <p className="p-10 text-foreground">Oportunidade não encontrada.</p>;

  return <div className="mx-auto max-w-6xl px-6 py-8">
    <Link to="/recrutador/oportunidades" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">← Voltar às oportunidades</Link>
    <div className="mt-3 flex flex-wrap items-center gap-2"><ModalityTag modality={opportunity.modality} /><h1 className="text-2xl font-bold text-foreground">{opportunity.title}</h1></div>
    <p className="mt-1 text-muted-foreground">Consulte os dados dos candidatos, atualize o status e acompanhe as etapas seletivas.</p>
    {applications.isError ? <p role="alert" className="mt-6 rounded-lg border border-border p-4 text-destructive">{applications.error.message}</p> : null}
    {updateStatus.isError ? <p role="alert" className="mt-4 text-sm text-destructive">{updateStatus.error.message}</p> : null}
    <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-card">
      <Table>
        <TableHeader><TableRow><TableHead>Aluno</TableHead><TableHead>Enviada em</TableHead><TableHead>Status</TableHead><TableHead>Atualizar status</TableHead><TableHead>Acompanhamento</TableHead></TableRow></TableHeader>
        <TableBody>{(applications.data?.items ?? []).map((application) => {
          const terminal = ["aprovado", "reprovado", "cancelada"].includes(application.status);
          return <TableRow key={application.id}>
            <TableCell><Link className="font-medium text-primary underline" to={`/recrutador/candidatos/${application.studentId}`}>{application.candidateName || `Aluno #${application.studentId}`}</Link>{application.course ? <span className="block text-xs text-muted-foreground">{application.course}</span> : null}{application.candidateEmail ? <span className="block text-xs text-muted-foreground">{application.candidateEmail}</span> : null}</TableCell>
            <TableCell>{new Date(application.appliedAt ?? application.createdAt).toLocaleDateString("pt-BR")}</TableCell>
            <TableCell><ApplicationStatusBadge status={application.status} /></TableCell>
            <TableCell><select aria-label={`Atualizar status da candidatura ${application.id}`} className="h-9 rounded-md border border-input bg-background px-2 text-sm" disabled={terminal || updateStatus.isPending} value={({ enviada: "SUBMITTED", em_analise: "UNDER_REVIEW", aprovado: "APPROVED", reprovado: "REJECTED", cancelada: "CANCELLED" } as Record<string, string>)[application.status] ?? application.status} onChange={(event) => updateStatus.mutate({ opportunityId, applicationId: Number(application.id), status: event.target.value as "UNDER_REVIEW" | "APPROVED" | "REJECTED" })}>
              <option value="SUBMITTED" disabled={application.status !== "enviada"}>Enviada</option><option value="UNDER_REVIEW">Em análise</option><option value="APPROVED">Aprovada</option><option value="REJECTED">Reprovada</option>
            </select></TableCell>
            <TableCell><Button type="button" variant="outline" size="sm" onClick={() => setWorkflowApplicationId((current) => current === Number(application.id) ? null : Number(application.id))}>{workflowApplicationId === Number(application.id) ? "Fechar" : "Histórico e etapas"}</Button></TableCell>
          </TableRow>;
        })}</TableBody>
      </Table>
      {!applications.data?.items.length ? <p className="p-8 text-center text-muted-foreground">Nenhuma candidatura nesta página.</p> : null}
    </div>
    {workflowApplicationId !== null ? <div className="mt-4"><ApplicationWorkflowPanel key={workflowApplicationId} opportunityId={opportunityId} applicationId={workflowApplicationId} /></div> : null}
    <div className="mt-4 flex gap-2">
      <Button variant="outline" disabled={page === 0 || applications.isFetching} onClick={() => setPage((current) => current - 1)}>Página anterior</Button>
      <Button variant="outline" disabled={!applications.data?.hasNext || applications.isFetching} onClick={() => setPage((current) => current + 1)}>Próxima página</Button>
    </div>
  </div>;
}
