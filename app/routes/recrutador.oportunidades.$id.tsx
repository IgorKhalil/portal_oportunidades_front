import { useConfirmSelection, useCloseRegistrations, useOpportunitySelection, useOwnedOpportunities, usePreviewSelection, useRecruiterApplications } from "@/hooks/use-portal-data";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { ApplicationStatusBadge, ModalityTag } from "@/components/ufma/status-badges";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ApiError } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CandidateFilters, SelectionPreview } from "@/services/application-service";

export function meta() { return [{ title: "Seleção de candidatos — UFMA" }]; }

const stageLabels = { REVIEW: "Em análise", INTERVIEW: "Entrevista", FINALIZED: "Finalizado" };

export default function OpportunityApplicationsRoute() {
  const { id = "" } = useParams();
  const opportunityId = /^[1-9]\d*$/.test(id) ? Number(id) : 0;
  const [page, setPage] = useState(0);
  const [filters, setFilters] = useState<CandidateFilters>({});
  const opportunities = useOwnedOpportunities();
  const applications = useRecruiterApplications(opportunityId, page, 20, filters);
  const process = useOpportunitySelection(opportunityId);
  const previewRequest = usePreviewSelection(opportunityId);
  const confirm = useConfirmSelection(opportunityId);
  const closeRegistrations = useCloseRegistrations(opportunityId);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [preview, setPreview] = useState<SelectionPreview | null>(null);
  const [notice, setNotice] = useState("");
  const opportunity = opportunities.data?.find((row) => row.id === id);
  const stage = process.data?.stage;
  useEffect(() => { setSelected(new Set()); setPreview(null); setPage(0); }, [opportunityId, stage]);

  const visibleSelected = applications.data?.items.filter((item) => selected.has(Number(item.id))).length ?? 0;

  async function openPreview() {
    setNotice("");
    try { setPreview(await previewRequest.mutateAsync([...selected])); }
    catch { /* The mutation error is shown below. */ }
  }

  async function conclude() {
    if (!preview) return;
    try {
      const result = await confirm.mutateAsync(preview);
      setPreview(null);
      setSelected(new Set());
      setNotice(result.stage === "FINALIZED" ? "Seleção concluída. Os resultados estão disponíveis para os alunos." : "Análise concluída. Os candidatos selecionados avançaram para entrevista.");
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setPreview(null);
        setSelected(new Set());
        setNotice("A confirmação expirou ou houve alteração nas candidaturas. Revise os candidatos e gere uma nova prévia.");
        void process.refetch();
        void applications.refetch();
      }
    }
  }

  if (opportunities.isPending || applications.isPending || process.isPending) return <p className="p-10 text-muted-foreground">Carregando seleção...</p>;
  if (opportunities.isError || process.isError) return <p role="alert" className="p-10 text-destructive">{opportunities.error?.message ?? process.error?.message}</p>;
  if (!opportunity || !process.data) return <p className="p-10 text-foreground">Oportunidade não encontrada.</p>;

  return <main className="mx-auto max-w-6xl px-6 py-8">
    <Link to="/recrutador/oportunidades" className="text-sm font-semibold text-primary underline">← Voltar às oportunidades</Link>
    <div className="mt-3 flex flex-wrap items-center gap-2"><ModalityTag modality={opportunity.modality} /><h1 className="text-2xl font-bold">{opportunity.title}</h1></div>
    <ol aria-label="Etapas do processo seletivo" className="my-6 flex flex-wrap gap-3">
      {process.data.stages.map((item, index) => <li key={item} aria-current={item === stage ? "step" : undefined} className={`rounded-lg border px-4 py-2 ${item === stage ? "border-primary bg-primary/10 font-semibold" : "border-border text-muted-foreground"}`}>{index + 1}. {stageLabels[item]}</li>)}
    </ol>
    <section className="rounded-xl border border-border bg-card p-5">
      <h2 className="font-semibold">{stage === "FINALIZED" ? "Resultados da seleção" : `Concluir ${stage === "INTERVIEW" ? "entrevista" : "análise"}`}</h2>
      {stage !== "FINALIZED" ? <>
        <p className="mt-2 text-sm text-muted-foreground">Selecione quem {stage === "INTERVIEW" ? "será aprovado" : "avançará para entrevista"}. Nenhum resultado muda até você revisar e confirmar a conclusão da etapa.</p>
        <p className="mt-2 text-sm"><strong>{selected.size}</strong> selecionado(s) ({selected.size - visibleSelected} fora da página/filtro atual) · <strong>{process.data.eligibleCount}</strong> candidatura(s) ativa(s) nesta etapa.</p>
        <p className="mt-1 text-sm text-muted-foreground">A conclusão considera todos os candidatos ativos da etapa, inclusive os de outras páginas e os ocultos pelos filtros. Os não selecionados serão reprovados.</p>
        {!process.data.registrationsClosed ? <div className="mt-4">
          <p className="mb-2 text-sm">As inscrições precisam estar encerradas para concluir a análise. Fechar inscrições permite continuar a seleção.</p>
          <Button variant="outline" disabled={closeRegistrations.isPending} onClick={() => {
            if (window.confirm("Fechar as inscrições agora? Novas candidaturas serão bloqueadas e você poderá continuar a seleção.")) closeRegistrations.mutate(undefined);
          }}>{closeRegistrations.isPending ? "Fechando inscrições..." : "Fechar inscrições"}</Button>
        </div> : null}
        <div className="mt-4 flex flex-wrap gap-2">
          <Button disabled={!process.data.canConclude || applications.isError || applications.isFetching || previewRequest.isPending || confirm.isPending} onClick={openPreview}>{previewRequest.isPending ? "Preparando prévia..." : "Revisar conclusão da etapa"}</Button>
          <Button variant="outline" disabled={!selected.size} onClick={() => { setSelected(new Set()); setPreview(null); }}>Limpar seleção</Button>
        </div>
      </> : <p className="mt-2 text-sm text-muted-foreground">A seleção terminou. Os resultados finais estão preservados.</p>}
    </section>
    {notice ? <p role="status" className="mt-4 rounded-lg border border-border p-4">{notice}</p> : null}
    {[applications.error, previewRequest.error, closeRegistrations.error].filter(Boolean).map((error, index) => <p key={index} role="alert" className="mt-4 text-sm text-destructive">{error!.message}</p>)}
    <form key={JSON.stringify(filters)} className="mt-6 rounded-xl border border-border bg-card p-4" onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const from = String(data.get("semesterFrom") ?? "");
      const to = String(data.get("semesterTo") ?? "");
      if (from && to && Number(from) > Number(to)) { setNotice("O período inicial deve ser menor ou igual ao final."); return; }
      setFilters({ name: String(data.get("name") ?? "").trim(), course: String(data.get("course") ?? "").trim(), semesterFrom: from ? Number(from) : undefined, semesterTo: to ? Number(to) : undefined, status: String(data.get("status") ?? "") });
      setPage(0); setNotice("");
    }}>
      <h2 className="font-semibold">Filtrar candidatos</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div><Label htmlFor="candidate-name">Nome</Label><Input id="candidate-name" name="name" defaultValue={filters.name ?? ""} maxLength={150} /></div>
        <div><Label htmlFor="candidate-course">Curso</Label><Input id="candidate-course" name="course" defaultValue={filters.course ?? ""} maxLength={150} /></div>
        <div><Label htmlFor="candidate-from">Período inicial</Label><Input id="candidate-from" name="semesterFrom" defaultValue={filters.semesterFrom ?? ""} type="number" min={1} max={32767} /></div>
        <div><Label htmlFor="candidate-to">Período final</Label><Input id="candidate-to" name="semesterTo" defaultValue={filters.semesterTo ?? ""} type="number" min={1} max={32767} /></div>
        <div><Label htmlFor="candidate-status">Status</Label><select id="candidate-status" name="status" defaultValue={filters.status ?? ""} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="">Todos</option><option value="SUBMITTED">Enviada</option><option value="UNDER_REVIEW">Em andamento</option><option value="APPROVED">Aprovado</option><option value="REJECTED">Reprovado</option><option value="CANCELLED">Cancelada</option></select></div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Nome e curso buscam parte do texto. Os filtros são combinados; o intervalo inclui os períodos inicial e final. Em andamento inclui candidatos em análise e entrevista.</p>
      <div className="mt-3 flex gap-2"><Button type="submit">Aplicar filtros</Button><Button type="button" variant="outline" onClick={(event) => { event.currentTarget.form?.reset(); setFilters({}); setPage(0); }}>Limpar filtros</Button></div>
      <p className="mt-2 text-sm" aria-live="polite">{applications.isFetching ? "Buscando candidatos..." : `${applications.data?.totalElements ?? 0} candidatura(s) encontrada(s). A seleção é preservada ao filtrar.`}</p>
    </form>
    <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-card">
      <Table>
        <TableHeader><TableRow><TableHead>Selecionar</TableHead><TableHead>Candidato</TableHead><TableHead>Enviada em</TableHead><TableHead>Situação</TableHead></TableRow></TableHeader>
        <TableBody>{applications.data?.items.map((application) => {
          const eligible = application.selectionStage === stage && !["aprovado", "reprovado", "cancelada"].includes(application.status) && stage !== "FINALIZED";
          const applicationId = Number(application.id);
          return <TableRow key={application.id}>
            <TableCell>{eligible ? <Checkbox aria-label={`Selecionar ${application.candidateName || `candidato ${application.studentId}`}`} checked={selected.has(applicationId)} disabled={confirm.isPending} onCheckedChange={(checked) => {
              setSelected((current) => { const next = new Set(current); if (checked === true) next.add(applicationId); else next.delete(applicationId); return next; });
              setPreview(null);
            }} /> : <span className="text-xs text-muted-foreground">—</span>}</TableCell>
            <TableCell><Link className="font-medium text-primary underline" to={`/recrutador/candidatos/${application.id}?oportunidade=${opportunityId}`}>{application.candidateName || `Aluno #${application.studentId}`}</Link><span className="block text-xs text-muted-foreground">{application.course}</span><span className="block text-xs text-muted-foreground">{application.candidateEmail}</span></TableCell>
            <TableCell>{new Date(application.appliedAt).toLocaleDateString("pt-BR")}</TableCell>
            <TableCell><ApplicationStatusBadge status={application.status} /></TableCell>
          </TableRow>;
        })}</TableBody>
      </Table>
      {!applications.data?.items.length ? <p className="p-8 text-center text-muted-foreground">Nenhuma candidatura nesta página.</p> : null}
    </div>
    <div className="mt-4 flex gap-2">
      <Button variant="outline" disabled={page === 0 || applications.isFetching} onClick={() => setPage((current) => current - 1)}>Página anterior</Button>
      <Button variant="outline" disabled={!applications.data?.hasNext || applications.isFetching} onClick={() => setPage((current) => current + 1)}>Próxima página</Button>
    </div>
    <Dialog open={preview !== null} onOpenChange={(open) => { if (!open && !confirm.isPending) setPreview(null); }}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Confirmar conclusão da {preview?.stage === "INTERVIEW" ? "entrevista" : "análise"}</DialogTitle>
          <DialogDescription>Confira os nomes e quantidades antes de concluir. Esta confirmação vale por cinco minutos e será recusada se as candidaturas mudarem.</DialogDescription>
        </DialogHeader>
        {preview ? <>
          {!preview.selected.length && preview.rejected.length > 0 ? <p role="alert" className="rounded-lg border border-destructive p-3 font-semibold text-destructive">Nenhum candidato selecionado. Todos os {preview.rejected.length} candidatos ativos desta etapa serão reprovados.</p> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <section><h3 className="font-semibold">{preview.stage === "REVIEW" ? "Avançarão para entrevista" : "Serão aprovados"}: {preview.selected.length}</h3><ul className="mt-2 list-inside list-disc text-sm">{preview.selected.map((item) => <li key={item.applicationId}>{item.name}</li>)}</ul></section>
            <section><h3 className="font-semibold text-destructive">Serão reprovados: {preview.rejected.length}</h3><ul className="mt-2 list-inside list-disc text-sm">{preview.rejected.map((item) => <li key={item.applicationId}>{item.name}</li>)}</ul></section>
          </div>
          {!preview.selected.length && !preview.rejected.length ? <p className="text-sm">Não há candidatos ativos nesta etapa. Você pode concluir para encerrar esta fase.</p> : null}
          {confirm.isError ? <p role="alert" className="text-sm text-destructive">{confirm.error.message}</p> : null}
          <DialogFooter><Button variant="outline" disabled={confirm.isPending} onClick={() => setPreview(null)}>Voltar e revisar</Button><Button variant={!preview.selected.length && preview.rejected.length ? "destructive" : "default"} disabled={confirm.isPending} onClick={conclude}>{confirm.isPending ? "Concluindo..." : !preview.selected.length && preview.rejected.length ? "Confirmar reprovação de todos" : "Confirmar conclusão"}</Button></DialogFooter>
        </> : null}
      </DialogContent>
    </Dialog>
  </main>;
}
