import { useActionMutation, useActionQuery } from "@agent-native/core/client/hooks";
import { IconShare } from "@tabler/icons-react";
import { useState } from "react";
import { useParams } from "react-router";

import { ModalityTag, OpportunityStatusBadge } from "@/components/ufma/status-badges";
import { Button } from "@/components/ui/button";
import { useDemoRole } from "@/hooks/use-demo-role";
import { formatDate } from "@/lib/ufma";

export function meta() {
  return [{ title: "Detalhes da oportunidade — UFMA" }];
}

export default function OpportunityDetailRoute() {
  const { id } = useParams();
  const role = useDemoRole();
  const [copied, setCopied] = useState(false);
  const { data: opportunities, isLoading } = useActionQuery("list-opportunities", {});
  const opp = opportunities?.find((o) => o.id === id);
  const { data: students } = useActionQuery(
    "list-profiles",
    { role: "aluno" },
    { enabled: role === "aluno" },
  );
  const student = students?.[0];
  const { data: myApplications } = useActionQuery(
    "list-applications",
    { candidateEmail: student?.email ?? "" },
    { enabled: Boolean(student) },
  );
  const alreadyApplied = myApplications?.some((a) => a.opportunityId === id) ?? false;
  const apply = useActionMutation("apply-to-opportunity");

  if (isLoading) return <p className="p-10 text-muted-foreground">Carregando...</p>;
  if (!opp) return <p className="p-10 text-foreground">Oportunidade não encontrada.</p>;

  const share = async () => {
    await navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_320px]">
      <article className="grid gap-8">
        <header className="grid gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <ModalityTag modality={opp.modality} />
            <OpportunityStatusBadge status={opp.status} />
          </div>
          <h1 className="text-3xl font-bold leading-tight text-foreground">{opp.title}</h1>
          <p className="text-muted-foreground">{opp.institution} · Recrutador: {opp.recruiter}</p>
        </header>

        <dl className="grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2">
          <div><dt className="text-sm text-muted-foreground">Localização</dt><dd className="font-semibold text-foreground">{opp.location}</dd></div>
          <div><dt className="text-sm text-muted-foreground">Prazo de inscrição</dt><dd className="font-semibold text-foreground">{formatDate(opp.deadline)}</dd></div>
          <div><dt className="text-sm text-muted-foreground">Vagas</dt><dd className="font-semibold text-foreground">{opp.slots}</dd></div>
          <div><dt className="text-sm text-muted-foreground">Bolsa / remuneração</dt><dd className="font-semibold text-foreground">{opp.compensation || "A combinar"}</dd></div>
        </dl>

        <section className="grid gap-2">
          <h2 className="text-xl font-semibold text-foreground">Descrição</h2>
          <p className="leading-relaxed text-foreground">{opp.description}</p>
        </section>

        <section className="grid gap-2">
          <h2 className="text-xl font-semibold text-foreground">Requisitos</h2>
          <p className="leading-relaxed text-foreground">{opp.requirements}</p>
        </section>

        <section className="grid gap-3">
          <h2 className="text-xl font-semibold text-foreground">Cronograma do processo seletivo</h2>
          <ol className="grid gap-2">
            {opp.stages.map((stage, index) => (
              <li key={stage.id} className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{index + 1}</span>
                <span className="text-foreground">{stage.name}</span>
              </li>
            ))}
          </ol>
          <p className="text-sm text-muted-foreground">Inscrições até {formatDate(opp.deadline)}.</p>
        </section>
      </article>

      <aside className="h-fit rounded-xl border border-border bg-card p-5 lg:sticky lg:top-6">
        <p className="text-sm text-muted-foreground">Vagas disponíveis</p>
        <p className="text-2xl font-bold text-foreground">{opp.slots}</p>
        <div className="mt-5 grid gap-3">
          {role === "aluno" ? (
            <Button
              size="lg"
              disabled={!student || alreadyApplied || apply.isPending || opp.status !== "aberta"}
              onClick={() =>
                student &&
                apply.mutate({ opportunityId: opp.id, candidateName: student.name, course: student.course })
              }
            >
              {alreadyApplied ? "Candidatura enviada" : apply.isPending ? "Enviando..." : "Candidatar-se"}
            </Button>
          ) : (
            <p className="text-sm text-muted-foreground">Entre como aluno para se candidatar.</p>
          )}
          {apply.isError ? (
            <p role="alert" className="text-sm text-[hsl(var(--ufma-crimson))]">{apply.error.message}</p>
          ) : null}
          <Button variant="outline" onClick={share}>
            <IconShare size={16} aria-hidden="true" /> Compartilhar Link
          </Button>
          {copied ? <p role="status" className="text-sm text-muted-foreground">Link copiado.</p> : null}
        </div>
      </aside>
    </div>
  );
}
