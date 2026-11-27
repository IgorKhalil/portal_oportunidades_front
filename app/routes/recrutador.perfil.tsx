import { useCatalogItems, useRecruiterProfile, useUpdateRecruiterProfile } from "@/hooks/use-portal-data";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ProfileRow } from "@/lib/ufma";

export function meta() {
  return [{ title: "Perfil do recrutador — UFMA" }];
}

export default function RecruiterProfileRoute() {
  const { data: recruiter, isLoading, isError, error } = useRecruiterProfile();
  if (isLoading || (!recruiter && !isError)) return <p className="p-10 text-muted-foreground">Carregando...</p>;
  if (isError) return <p role="alert" className="p-10 text-destructive">{error.message}</p>;
  if (!recruiter) return <p className="p-10 text-muted-foreground">Perfil de recrutador indisponível.</p>;
  return <RecruiterProfileForm key={recruiter.id} profile={recruiter} />;
}

function RecruiterProfileForm({ profile }: { profile: ProfileRow }) {
  const recruiterTypes = useCatalogItems("RECRUITER_TYPE", true);
  const [saved, setSaved] = useState(false);
  const update = useUpdateRecruiterProfile({
    onSuccess: () => setSaved(true),
  });

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setSaved(false);
    update.mutate({
      organizationName: String(form.get("organization") ?? ""),
      type: String(form.get("type") ?? ""),
      description: String(form.get("description") ?? ""),
      focusArea: String(form.get("focusArea") ?? ""),
      website: String(form.get("website") ?? ""),
    });
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <h1 className="text-2xl font-bold text-foreground">Perfil do recrutador</h1>
      <p className="mt-1 text-muted-foreground">Estas informações aparecem nas oportunidades que você divulga.</p>
      <form onSubmit={submit} className="mt-6 grid gap-6 rounded-xl border border-border bg-card p-6">
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-2 text-base font-semibold text-foreground">Identificação</legend>
          <div className="grid gap-1.5"><Label htmlFor="name">Nome</Label><Input id="name" value={profile.name} readOnly disabled /></div>
          <div className="grid gap-1.5"><Label htmlFor="email">E-mail</Label><Input id="email" value={profile.email} readOnly disabled /></div>
          <div className="grid gap-1.5"><Label htmlFor="organization">Vínculo ou organização</Label><Input id="organization" name="organization" defaultValue={profile.organization} required={profile.sector !== "PROFESSOR"} /></div>
          <div className="grid gap-1.5">
            <Label htmlFor="type">Tipo de recrutador</Label>
            <select id="type" name="type" defaultValue={profile.sector} className="h-10 rounded-md border border-input bg-background px-3 text-foreground">
              <option value="">Selecione</option>
              {recruiterTypes.data?.map((type) => (
                <option key={type.code} value={type.code}>{type.label}{type.active ? "" : " (inativo)"}</option>
              ))}
            </select>
          </div>
          <div className="grid gap-1.5"><Label htmlFor="focusArea">Área de atuação</Label><Input id="focusArea" name="focusArea" defaultValue={profile.focusArea} /></div>
          <div className="grid gap-1.5"><Label htmlFor="website">Site</Label><Input id="website" name="website" type="url" defaultValue={profile.website} /></div>
          <div className="grid gap-1.5 sm:col-span-2"><Label htmlFor="description">Sobre</Label><Textarea id="description" name="description" rows={4} defaultValue={profile.bio} /></div>
        </fieldset>
        <div className="flex items-center gap-4">
          <Button type="submit" disabled={update.isPending}>{update.isPending ? "Salvando..." : "Salvar perfil"}</Button>
          {saved ? <p role="status" className="text-sm text-muted-foreground">Perfil salvo.</p> : null}
          {update.isError ? <p role="alert" className="text-sm text-[hsl(var(--ufma-crimson))]">{update.error.message}</p> : null}
        </div>
      </form>
    </div>
  );
}
