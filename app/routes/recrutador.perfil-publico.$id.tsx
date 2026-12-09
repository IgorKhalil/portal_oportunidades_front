import { Link, useParams } from "react-router";
import { usePublicRecruiterProfile } from "@/hooks/use-portal-data";
import { Badge } from "@/components/ui/badge";
import { CatalogLabel } from "@/components/ufma/catalog-label";

export function meta() { return [{ title: "Perfil do recrutador — UFMA" }]; }

export default function PublicRecruiterProfileRoute() {
  const { id = "" } = useParams();
  const recruiterId = /^[1-9]\d*$/.test(id) ? Number(id) : 0;
  const profile = usePublicRecruiterProfile(recruiterId);
  if (!recruiterId) return <p className="p-10 text-muted-foreground">Perfil não encontrado.</p>;
  if (profile.isPending) return <p className="p-10 text-muted-foreground">Carregando perfil...</p>;
  if (profile.isError || !profile.data) return <p role="alert" className="p-10 text-destructive">Não foi possível carregar este perfil.</p>;
  const website = profile.data.website ? safeWebsite(profile.data.website) : undefined;
  return <main className="mx-auto max-w-3xl px-6 py-8">
    <Link to="/" className="text-sm text-primary underline">← Voltar às oportunidades</Link>
    <section className="mt-5 rounded-xl border border-border bg-card p-6">
      <Badge variant="outline"><CatalogLabel category="RECRUITER_TYPE" code={profile.data.sector ?? ""} /></Badge>
      <h1 className="mt-3 text-2xl font-bold text-foreground">{profile.data.name}</h1>
      {profile.data.organization ? <p className="mt-1 text-muted-foreground">{profile.data.organization}</p> : null}
      {profile.data.focusArea ? <p className="mt-3 text-sm"><strong>Atuação:</strong> {profile.data.focusArea}</p> : null}
      {profile.data.bio ? <p className="mt-4 whitespace-pre-wrap text-muted-foreground">{profile.data.bio}</p> : null}
      {website ? <a className="mt-4 inline-block text-primary underline" href={website} target="_blank" rel="noreferrer">Acessar site</a> : null}
      <p className="mt-2 text-muted-foreground">{profile.data.status === "authorized" ? "Recrutador autorizado" : "Autorização pendente"}</p>
    </section>
  </main>;
}

function safeWebsite(value: string) {
  try { const url = new URL(value); return ["https:", "http:"].includes(url.protocol) ? url.href : undefined; } catch { return undefined; }
}
