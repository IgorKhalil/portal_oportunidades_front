import { Link, useParams, useSearchParams } from "react-router";
import { useCandidateProfile } from "@/hooks/use-portal-data";

export function meta() { return [{ title: "Perfil do candidato — UFMA" }]; }

export default function CandidateProfileRoute() {
  const { id = "" } = useParams();
  const [search] = useSearchParams();
  const opportunityId = Number(search.get("oportunidade"));
  const applicationId = /^[1-9]\d*$/.test(id) ? Number(id) : 0;
  const profile = useCandidateProfile(opportunityId, applicationId);
  if (!applicationId || !Number.isSafeInteger(opportunityId) || opportunityId < 1) return <p className="p-10 text-muted-foreground">Perfil não encontrado.</p>;
  if (profile.isPending) return <p className="p-10 text-muted-foreground">Carregando perfil...</p>;
  if (profile.isError || !profile.data) return <p role="alert" className="p-10 text-destructive">Não foi possível carregar este perfil.</p>;
  const student = profile.data;
  return <main className="mx-auto max-w-4xl px-6 py-8">
    <Link to="/recrutador/oportunidades" className="text-sm text-primary underline">← Voltar às oportunidades</Link>
    <section className="mt-5 rounded-xl border border-border bg-card p-6">
      <h1 className="text-2xl font-bold text-foreground">{student.name}</h1>
      <p className="mt-1 text-muted-foreground">{student.email}</p>
      <dl className="mt-5 grid gap-4 sm:grid-cols-2">
        <div><dt className="text-sm text-muted-foreground">Curso</dt><dd>{student.course || "Não informado"}</dd></div>
        <div><dt className="text-sm text-muted-foreground">Semestre</dt><dd>{student.semester ?? "Não informado"}</dd></div>
      </dl>
      {student.summary ? <section className="mt-6"><h2 className="font-semibold">Resumo</h2><p className="mt-1 whitespace-pre-wrap text-muted-foreground">{student.summary}</p></section> : null}
      {student.skills ? <section className="mt-6"><h2 className="font-semibold">Habilidades</h2><p className="mt-1 whitespace-pre-wrap text-muted-foreground">{student.skills}</p></section> : null}
      {student.interests ? <section className="mt-6"><h2 className="font-semibold">Interesses</h2><p className="mt-1 whitespace-pre-wrap text-muted-foreground">{student.interests}</p></section> : null}
      <section className="mt-6">
        <h2 className="font-semibold">Experiências</h2>
        {!student.experiences?.length ? <p className="mt-1 text-sm text-muted-foreground">Nenhuma experiência cadastrada.</p> : <ul className="mt-2 grid gap-3">{student.experiences.map((experience, index) => <li key={experience.id ?? index} className="rounded-lg border border-border p-4"><p className="font-medium">{experience.position} · {experience.organization}</p>{experience.description ? <p className="mt-1 text-sm text-muted-foreground">{experience.description}</p> : null}</li>)}</ul>}
      </section>
    </section>
  </main>;
}
