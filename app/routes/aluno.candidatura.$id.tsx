import { useStudentApplication } from "@/hooks/use-portal-data";
import { useParams, Link } from "react-router";
import { ApplicationStatusBadge } from "@/components/ufma/status-badges";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/ufma";

export function meta() { return [{ title: "Minha candidatura — UFMA" }]; }

export default function ApplicationDetailRoute() {
  const { id = "" } = useParams();
  const applicationId = /^[1-9]\d*$/.test(id) ? Number(id) : 0;
  const query = useStudentApplication(applicationId);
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
    <p className="rounded-lg border border-border bg-card p-5 text-sm text-muted-foreground">Aqui você acompanha o status atual da candidatura. O histórico e as etapas são exibidos na gestão do recrutador.</p>
  </div>;
}
