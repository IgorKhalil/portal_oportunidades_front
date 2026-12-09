import { ApiError } from "@/lib/api";
import { useApplyToOpportunity, useFollowingStatus, usePublicOpportunity, useSetRecruiterFollowing, useStudentApplicationForOpportunity } from "@/hooks/use-portal-data";
import { usePortalSession } from "@/hooks/use-portal-session";
import { IconShare } from "@tabler/icons-react";
import { useState } from "react";
import { useParams } from "react-router";
import { Link } from "react-router";

import { ModalityTag, OpportunityStatusBadge } from "@/components/ufma/status-badges";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/ufma";

export function meta() {
  return [{ title: "Detalhes da oportunidade — UFMA" }];
}

export default function OpportunityDetailRoute() {
  const { id } = useParams();
  const [copied, setCopied] = useState(false);
  const { data: opp, isLoading, isError, error } = usePublicOpportunity(id ?? "");
  const { session, roles } = usePortalSession();
  const following = useFollowingStatus(opp?.recruiterId);
  const studentApplication = useStudentApplicationForOpportunity(Number(opp?.id ?? 0));
  const toggleFollowing = useSetRecruiterFollowing();
  const apply = useApplyToOpportunity();

  if (isLoading || (!opp && !isError)) return <p className="p-10 text-muted-foreground">Carregando...</p>;
  if (isError) return <p role="alert" className="p-10 text-foreground">{error instanceof ApiError && error.status === 404 ? "Esta oportunidade foi encerrada ou está indisponível." : "Não foi possível carregar a oportunidade."}</p>;
  if (!opp) return <p className="p-10 text-foreground">Oportunidade não encontrada.</p>;

  const now = Date.now();
  const startsAt = Date.parse(opp.registrationStartsAt);
  const endsAt = Date.parse(opp.deadline);
  const applicationWindow = !Number.isFinite(startsAt) || !Number.isFinite(endsAt) || opp.status !== "aberta"
    ? "unavailable"
    : opp.registrationsClosedAt || opp.selectionStage === "INTERVIEW" || opp.selectionStage === "FINALIZED" ? "ended" : now < startsAt ? "upcoming" : now > endsAt ? "ended" : "open";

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

        </header>

        <dl className="grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2">
          <div><dt className="text-sm text-muted-foreground">Localização</dt><dd className="font-semibold text-foreground">{opp.location}</dd></div>
          <div><dt className="text-sm text-muted-foreground">Prazo de inscrição</dt><dd className="font-semibold text-foreground">{formatDate(opp.deadline)}</dd></div>
          <div><dt className="text-sm text-muted-foreground">Vagas</dt><dd className="font-semibold text-foreground">{opp.slots}</dd></div>
        </dl>
        {opp.recruiterId ? <Link to={`/recrutador/perfil-publico/${opp.recruiterId}`} className="w-fit text-sm font-medium text-primary underline">Ver perfil de quem publicou</Link> : null}

        <section className="grid gap-2">
          <h2 className="text-xl font-semibold text-foreground">Descrição</h2>
          <p className="leading-relaxed text-foreground">{opp.description}</p>
        </section>

        <section className="grid gap-2">
          <h2 className="text-xl font-semibold text-foreground">Requisitos</h2>
          <p className="leading-relaxed text-foreground">{opp.requirements}</p>
        </section>


      </article>

      <aside className="h-fit rounded-xl border border-border bg-card p-5 lg:sticky lg:top-6">
        <p className="text-sm text-muted-foreground">Vagas disponíveis</p>
        <p className="text-2xl font-bold text-foreground">{opp.slots}</p>
        <div className="mt-5 grid gap-3">
          {roles.includes("aluno") ? <Button disabled={apply.isPending || studentApplication.isPending || Boolean(studentApplication.data) || applicationWindow !== "open"} onClick={() => apply.mutate(Number(opp.id))}>{apply.isPending ? "Enviando..." : studentApplication.isPending ? "Verificando candidatura..." : studentApplication.data ? studentApplication.data.status === "cancelada" ? "Candidatura cancelada" : "Você já se candidatou" : applicationWindow === "upcoming" ? "Inscrições ainda não iniciaram" : applicationWindow === "ended" ? "Inscrições encerradas" : applicationWindow === "unavailable" ? "Candidaturas indisponíveis" : "Candidatar-se"}</Button> : null}
          {roles.includes("aluno") && studentApplication.isError ? <p role="alert" className="text-sm text-destructive">Não foi possível verificar se você já se candidatou. Atualize a página e tente novamente.</p> : null}
          {roles.includes("aluno") && applicationWindow === "upcoming" ? <p role="status" className="text-sm text-muted-foreground">As inscrições começam em {formatDate(opp.registrationStartsAt)}.</p> : null}
          {roles.includes("aluno") && applicationWindow === "ended" ? <p role="status" className="text-sm text-muted-foreground">As inscrições desta oportunidade estão encerradas.</p> : null}
          {roles.includes("aluno") && opp.recruiterId ? <Button variant="outline" disabled={toggleFollowing.isPending || following.isLoading} onClick={() => toggleFollowing.mutate({ recruiterId: opp.recruiterId!, following: !following.data?.following })}>{following.data?.following ? "Deixar de seguir recrutador" : "Seguir recrutador"}</Button> : null}
          {apply.isError ? <p role="alert" className="text-sm text-destructive">{apply.error.message}</p> : null}
          {toggleFollowing.isError ? <p role="alert" className="text-sm text-destructive">{toggleFollowing.error.message}</p> : null}
          <Button variant="outline" onClick={share}>
            <IconShare size={16} aria-hidden="true" /> Compartilhar Link
          </Button>
          {copied ? <p role="status" className="text-sm text-muted-foreground">Link copiado.</p> : null}
        </div>
      </aside>
    </div>
  );
}
