import { useActionQuery } from "@agent-native/core/client/hooks";
import { useParams } from "react-router";

import { ApplicationStatusBadge } from "@/components/ufma/status-badges";
import { Stepper } from "@/components/ufma/stepper";
import { APP_STATUS_LABEL } from "@/lib/ufma";

export function meta() {
  return [{ title: "Processo seletivo — UFMA" }];
}

export default function ApplicationProcessRoute() {
  const { id } = useParams();
  const { data: students } = useActionQuery("list-profiles", { role: "aluno" });
  const student = students?.[0];
  const { data: applications } = useActionQuery(
    "list-applications",
    { candidateEmail: student?.email ?? "" },
    { enabled: Boolean(student) },
  );
  const { data: opportunities } = useActionQuery("list-opportunities", {});

  const application = applications?.find((a) => a.id === id);
  const opp = opportunities?.find((o) => o.id === application?.opportunityId);
  if (!application || !opp) return <p className="p-10 text-muted-foreground">Carregando...</p>;

  const steps = opp.stages.map((s) => s.name);
  const finished = application.status === "aprovado" || application.status === "reprovado";

  return (
    <div className="mx-auto grid max-w-4xl gap-8 px-6 py-8">
      <header className="grid gap-2">
        <p className="text-sm text-muted-foreground">{opp.institution}</p>
        <h1 className="text-2xl font-bold text-foreground">{opp.title}</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">Sua situação:</span>
          <ApplicationStatusBadge status={application.status} />
        </div>
      </header>

      <section aria-labelledby="timeline-title" className="rounded-xl border border-border bg-card p-6">
        <h2 id="timeline-title" className="mb-5 text-lg font-semibold text-foreground">Etapas do processo</h2>
        <Stepper steps={steps} current={application.stageIndex} />
        <p className="mt-6 text-sm text-muted-foreground">
          {finished
            ? `Resultado final: ${APP_STATUS_LABEL[application.status]}.`
            : `Você está na etapa "${steps[application.stageIndex]}".`}
        </p>
      </section>
    </div>
  );
}
