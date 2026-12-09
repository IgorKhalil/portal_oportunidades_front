import { useStudentApplication, useStudentSelection } from "@/hooks/use-portal-data";
import { useParams, Link } from "react-router";
import { ApplicationStatusBadge } from "@/components/ufma/status-badges";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/ufma";

export function meta() { return [{ title: "Minha candidatura — UFMA" }]; }

export default function ApplicationDetailRoute() {
  const { id = "" } = useParams();
  const applicationId = /^[1-9]\d*$/.test(id) ? Number(id) : 0;
  const query = useStudentApplication(applicationId);
  const selection = useStudentSelection(applicationId);
  if (query.isLoading) return <p className="p-10 text-muted-foreground">Carregando candidatura...</p>;
  if (query.isError) return <p role="alert" className="p-10 text-destructive">{query.error.message}</p>;
  const application = query.data;
  if (!application) return <p className="p-10 text-foreground">Candidatura não encontrada.</p>;
  return <div className="mx-auto grid max-w-3xl gap-6 px-6 py-8">
    <Button asChild variant="link" className="w-fit px-0"><Link to="/aluno/candidaturas">← Voltar às candidaturas</Link></Button>
    <header className="grid gap-2 rounded-xl border border-border bg-card p-6">
      <p className="text-sm text-muted-foreground">{application.opportunity?.location ?? "Oportunidade"}</p>
      <h1 className="text-2xl font-bold text-foreground">{application.opportunity?.title ?? "Candidatura"}</h1>
      <div className="flex flex-wrap items-center gap-3"><span className="text-sm text-muted-foreground">Status</span><ApplicationStatusBadge status={application.status} /></div>
      <p className="text-sm text-muted-foreground">Enviada em {formatDate(application.appliedAt ?? application.createdAt)}</p>
    </header>
    <section className="rounded-xl border border-border bg-card p-5">
      <h2 className="font-semibold">Acompanhamento da seleção</h2>
      {selection.isPending ? <p className="mt-3 text-sm">Carregando etapas...</p> : selection.isError ? <p role="alert" className="mt-3 text-sm text-destructive">{selection.error.message}</p> : selection.data ? <>
        <ol aria-label="Etapas da candidatura" className="mt-4 grid gap-3 sm:grid-cols-3">
          {selection.data.stages.map((stage, index) => <li key={stage} aria-current={stage === selection.data.stage ? "step" : undefined} className={`rounded-lg border p-3 ${stage === selection.data.stage ? "border-primary bg-primary/10 font-semibold" : "border-border text-muted-foreground"}`}>
            {index + 1}. {stage === "REVIEW" ? "Em análise" : stage === "INTERVIEW" ? "Entrevista" : "Finalizado"}{stage === selection.data.stage ? <span className="block text-xs">{stage === "FINALIZED" ? "Processo concluído para esta candidatura" : "Etapa atual"}</span> : null}
          </li>)}
        </ol>
        {selection.data.stage === "FINALIZED" ? <p className="mt-4 text-sm font-semibold">Resultado: {selection.data.status === "APPROVED" ? "Aprovado" : selection.data.status === "REJECTED" ? "Reprovado" : "Cancelado"}</p> : <p className="mt-4 text-sm text-muted-foreground">As entrevistas e avaliações acontecem fora da plataforma. Acompanhe aqui o andamento informado pelo recrutador.</p>}
      </> : null}
    </section>
  </div>;
}
