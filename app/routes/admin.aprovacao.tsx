import { useActionMutation, useActionQuery } from "@agent-native/core/client/hooks";
import { useState } from "react";

import { ModalityTag } from "@/components/ufma/status-badges";
import { Button } from "@/components/ui/button";
import { formatDate, type OpportunityRow } from "@/lib/ufma";

export function meta() {
  return [{ title: "Aprovação de oportunidades — UFMA" }];
}

export default function OpportunityApprovalRoute() {
  const { data: opportunities, isLoading, refetch } = useActionQuery("list-opportunities", {
    status: "pendente",
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const pending = opportunities ?? [];
  const current: OpportunityRow | undefined =
    pending.find((o) => o.id === selectedId) ?? pending[0];

  const decide = useActionMutation("set-opportunity-status", {
    onSuccess: () => {
      setSelectedId(null);
      refetch();
    },
  });

  if (isLoading) return <p className="p-10 text-muted-foreground">Carregando...</p>;

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <h1 className="text-2xl font-bold text-foreground">Aprovação de oportunidades</h1>
      <p className="mt-1 text-muted-foreground">{pending.length} postagem(ns) aguardando análise.</p>

      {pending.length === 0 ? (
        <p className="mt-8 rounded-xl border border-border bg-card p-6 text-foreground">Nenhuma oportunidade pendente.</p>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[320px_1fr]">
          <ul className="grid content-start gap-2" aria-label="Oportunidades pendentes">
            {pending.map((opp) => (
              <li key={opp.id}>
                <button
                  type="button"
                  aria-current={current?.id === opp.id}
                  onClick={() => setSelectedId(opp.id)}
                  className={`w-full rounded-lg border-2 p-3 text-left ${
                    current?.id === opp.id ? "border-primary bg-primary/10" : "border-border bg-card"
                  }`}
                >
                  <span className="block font-semibold text-foreground">{opp.title}</span>
                  <span className="block text-sm text-muted-foreground">{opp.institution}</span>
                </button>
              </li>
            ))}
          </ul>

          {current ? (
            <article className="grid gap-5 rounded-xl border border-border bg-card p-6">
              <div className="flex flex-wrap items-center gap-2">
                <ModalityTag modality={current.modality} />
                <span className="text-sm text-muted-foreground">Enviada por {current.recruiter}</span>
              </div>
              <h2 className="text-xl font-bold text-foreground">{current.title}</h2>
              <dl className="grid gap-3 sm:grid-cols-3">
                <div><dt className="text-sm text-muted-foreground">Área</dt><dd className="font-semibold text-foreground">{current.area}</dd></div>
                <div><dt className="text-sm text-muted-foreground">Prazo</dt><dd className="font-semibold text-foreground">{formatDate(current.deadline)}</dd></div>
                <div><dt className="text-sm text-muted-foreground">Vagas</dt><dd className="font-semibold text-foreground">{current.slots}</dd></div>
              </dl>
              <section className="grid gap-1">
                <h3 className="font-semibold text-foreground">Descrição</h3>
                <p className="text-foreground">{current.description}</p>
              </section>
              <section className="grid gap-1">
                <h3 className="font-semibold text-foreground">Etapas propostas</h3>
                <ol className="list-decimal pl-5 text-foreground">
                  {current.stages.map((s) => <li key={s.id}>{s.name}</li>)}
                </ol>
              </section>
              <div className="flex flex-wrap gap-3">
                <Button disabled={decide.isPending} onClick={() => decide.mutate({ id: current.id, status: "aberta" })}>
                  Aprovar e publicar
                </Button>
                <Button
                  variant="outline"
                  disabled={decide.isPending}
                  onClick={() => decide.mutate({ id: current.id, status: "encerrada" })}
                >
                  Rejeitar
                </Button>
              </div>
              {decide.isError ? <p role="alert" className="text-sm text-[hsl(var(--ufma-crimson))]">{decide.error.message}</p> : null}
            </article>
          ) : null}
        </div>
      )}
    </div>
  );
}
