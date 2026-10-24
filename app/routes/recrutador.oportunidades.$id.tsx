import { useActionMutation, useActionQuery } from "@agent-native/core/client/hooks";
import { IconColumns, IconList, IconPrinter } from "@tabler/icons-react";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";

import { ApplicationStatusBadge, ModalityTag } from "@/components/ufma/status-badges";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { APP_STATUS_LABEL, type ApplicationRow, type ProfileRow } from "@/lib/ufma";

export function meta() {
  return [{ title: "Candidatos — UFMA" }];
}

const STAGE_WARNING =
  "Atenção: Ao avançar os candidatos selecionados para a próxima fase, todos os alunos não analisados/não selecionados nesta fase serão automaticamente marcados como REPROVADOS.";

export default function OpportunityPipelineRoute() {
  const { id = "" } = useParams();
  const { data: opportunities, isLoading: loadingOpp } = useActionQuery("list-opportunities", {});
  const { data: applications, refetch } = useActionQuery("list-applications", { opportunityId: id });
  const { data: students } = useActionQuery("list-profiles", { role: "aluno" });
  const [view, setView] = useState<"colunas" | "lista">("colunas");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [candidate, setCandidate] = useState<ApplicationRow | null>(null);
  const [sortAsc, setSortAsc] = useState(true);

  const advance = useActionMutation("advance-applications", {
    onSuccess: () => {
      setSelected(new Set());
      setConfirmOpen(false);
      refetch();
    },
  });

  const opp = opportunities?.find((o) => o.id === id);
  const apps = useMemo(() => applications ?? [], [applications]);

  const selectedApps = apps.filter((a) => selected.has(a.id));
  const selectedStages = new Set(selectedApps.map((a) => a.stageIndex));
  const sameStage = selectedStages.size <= 1;
  const currentStageIndex = selectedApps[0]?.stageIndex ?? 0;
  const nextStageName = opp?.stages[currentStageIndex + 1]?.name ?? "Resultado final";
  const currentStageName = opp?.stages[currentStageIndex]?.name ?? "";

  const toggle = (appId: string) =>
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(appId)) next.delete(appId);
      else next.add(appId);
      return next;
    });

  const sortedList = useMemo(
    () =>
      [...apps].sort((a, b) =>
        a.candidateName.localeCompare(b.candidateName, "pt-BR") * (sortAsc ? 1 : -1),
      ),
    [apps, sortAsc],
  );

  if (loadingOpp) return <p className="p-10 text-muted-foreground">Carregando...</p>;
  if (!opp) return <p className="p-10 text-foreground">Oportunidade não encontrada.</p>;

  const canAdvance = selected.size > 0 && sameStage;

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <Link to="/recrutador/oportunidades" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
        ← Voltar às oportunidades
      </Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2"><ModalityTag modality={opp.modality} /></div>
          <h1 className="mt-2 text-2xl font-bold text-foreground">{opp.title}</h1>
          <p className="text-muted-foreground">{apps.length} candidatos inscritos</p>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Modo de visualização">
          <Button variant={view === "colunas" ? "default" : "outline"} aria-pressed={view === "colunas"} onClick={() => setView("colunas")}>
            <IconColumns size={16} /> Colunas por etapa
          </Button>
          <Button variant={view === "lista" ? "default" : "outline"} aria-pressed={view === "lista"} onClick={() => setView("lista")}>
            <IconList size={16} /> Lista
          </Button>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4">
        <p className="text-sm text-foreground" aria-live="polite">
          {selected.size === 0
            ? "Selecione os alunos que avançam de fase."
            : `${selected.size} selecionado(s)${sameStage ? ` na etapa "${currentStageName}"` : ""}.`}
        </p>
        {!sameStage ? (
          <p role="alert" className="text-sm font-semibold text-[hsl(var(--ufma-crimson))]">
            Selecione candidatos de uma única etapa por vez.
          </p>
        ) : null}
        <div className="ml-auto flex gap-2">
          <Button variant="outline" disabled={selected.size === 0} onClick={() => setSelected(new Set())}>
            Limpar seleção
          </Button>
          <Button disabled={!canAdvance} onClick={() => setConfirmOpen(true)}>
            Avançar de fase
          </Button>
        </div>
      </div>

      {view === "colunas" ? (
        <div className="mt-6 grid gap-4 md:grid-cols-3 lg:grid-cols-4">
          {opp.stages.map((stage) => {
            const inStage = apps.filter((a) => a.stageIndex === stage.position);
            return (
              <section key={stage.id} aria-labelledby={`stage-${stage.id}`} className="grid content-start gap-3 rounded-xl border border-border bg-muted/40 p-3">
                <h2 id={`stage-${stage.id}`} className="flex items-center justify-between text-sm font-bold text-foreground">
                  <span>{stage.name}</span>
                  <span className="rounded-full bg-card px-2 py-0.5 text-xs">{inStage.length}</span>
                </h2>
                {inStage.length === 0 ? <p className="text-sm text-muted-foreground">Nenhum candidato.</p> : null}
                {inStage.map((app) => (
                  <CandidateCard
                    key={app.id}
                    app={app}
                    checked={selected.has(app.id)}
                    onToggle={() => toggle(app.id)}
                    onOpen={() => setCandidate(app)}
                  />
                ))}
              </section>
            );
          })}
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-card">
          <Table>
            <caption className="sr-only">Candidatos da oportunidade</caption>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12"><span className="sr-only">Selecionar</span></TableHead>
                <TableHead aria-sort={sortAsc ? "ascending" : "descending"}>
                  <button type="button" className="font-semibold" onClick={() => setSortAsc((v) => !v)}>
                    Nome {sortAsc ? "↑" : "↓"}
                  </button>
                </TableHead>
                <TableHead>Curso</TableHead>
                <TableHead>Etapa</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Perfil</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedList.map((app) => (
                <TableRow key={app.id}>
                  <TableCell>
                    <Checkbox
                      checked={selected.has(app.id)}
                      onCheckedChange={() => toggle(app.id)}
                      aria-label={`Selecionar ${app.candidateName}`}
                    />
                  </TableCell>
                  <TableCell className="font-semibold text-foreground">{app.candidateName}</TableCell>
                  <TableCell>{app.course}</TableCell>
                  <TableCell>{opp.stages[app.stageIndex]?.name ?? "—"}</TableCell>
                  <TableCell><ApplicationStatusBadge status={app.status} /></TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm" onClick={() => setCandidate(app)}>
                      Ver perfil
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Avançar {selected.size} candidato(s) para "{nextStageName}"?</DialogTitle>
            <DialogDescription asChild>
              <div className="grid gap-3">
                <p className="rounded-md border-2 border-[hsl(var(--ufma-crimson))] bg-[hsl(var(--ufma-crimson))]/10 p-3 font-semibold text-[hsl(var(--ufma-crimson))]">
                  {STAGE_WARNING}
                </p>
                <p className="text-foreground">
                  Os alunos selecionados: {selectedApps.map((a) => a.candidateName).join(", ")}.
                </p>
              </div>
            </DialogDescription>
          </DialogHeader>
          {advance.isError ? <p role="alert" className="text-sm text-[hsl(var(--ufma-crimson))]">{advance.error.message}</p> : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>Cancelar</Button>
            <Button
              disabled={advance.isPending}
              onClick={() => advance.mutate({ opportunityId: opp.id, applicationIds: [...selected] })}
            >
              {advance.isPending ? "Avançando..." : "Confirmar avanço"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <CandidateDialog
        app={candidate}
        profile={students?.find((s: ProfileRow) => s.email === candidate?.candidateEmail)}
        onClose={() => setCandidate(null)}
      />
    </div>
  );
}

function CandidateCard({
  app,
  checked,
  onToggle,
  onOpen,
}: {
  app: ApplicationRow;
  checked: boolean;
  onToggle: () => void;
  onOpen: () => void;
}) {
  return (
    <article className="grid gap-2 rounded-lg border border-border bg-card p-3">
      <div className="flex items-start gap-2">
        <Checkbox checked={checked} onCheckedChange={onToggle} aria-label={`Selecionar ${app.candidateName}`} />
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-foreground">{app.candidateName}</h3>
          <p className="text-xs text-muted-foreground">{app.course}</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <ApplicationStatusBadge status={app.status} />
        <Button variant="outline" size="sm" onClick={onOpen}>Ver perfil</Button>
      </div>
    </article>
  );
}

function CandidateDialog({
  app,
  profile,
  onClose,
}: {
  app: ApplicationRow | null;
  profile: ProfileRow | undefined;
  onClose: () => void;
}) {
  const { data: history } = useActionQuery(
    "list-applications",
    { candidateEmail: app?.candidateEmail ?? "" },
    { enabled: Boolean(app) },
  );
  const { data: opportunities } = useActionQuery("list-opportunities", {}, { enabled: Boolean(app) });
  const skills = profile?.skills.split(",").map((s) => s.trim()).filter(Boolean) ?? [];

  return (
    <Dialog open={Boolean(app)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        {app ? (
          <>
            <DialogHeader>
              <DialogTitle>{app.candidateName}</DialogTitle>
              <DialogDescription>{app.course || "Curso não informado"} · {app.candidateEmail}</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 text-sm">
              <section className="grid gap-1">
                <h3 className="font-semibold text-foreground">Sobre</h3>
                <p className="text-foreground">{profile?.bio || "Sem resumo cadastrado."}</p>
              </section>
              <section className="grid gap-2">
                <h3 className="font-semibold text-foreground">Habilidades</h3>
                <ul className="flex flex-wrap gap-2">
                  {skills.length === 0 ? <li className="text-muted-foreground">Nenhuma habilidade cadastrada.</li> : null}
                  {skills.map((skill) => (
                    <li key={skill} className="rounded-full border border-border bg-muted px-3 py-1 text-foreground">{skill}</li>
                  ))}
                </ul>
              </section>
              <section className="grid gap-2">
                <h3 className="font-semibold text-foreground">Histórico de candidaturas</h3>
                <ul className="grid gap-1">
                  {(history ?? []).map((h) => (
                    <li key={h.id} className="flex justify-between gap-2 text-foreground">
                      <span>{opportunities?.find((o) => o.id === h.opportunityId)?.title ?? "Vaga"}</span>
                      <span>{APP_STATUS_LABEL[h.status] ?? h.status}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => window.print()}>
                <IconPrinter size={16} /> Baixar currículo PDF
              </Button>
              <Button onClick={onClose}>Fechar</Button>
            </DialogFooter>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
