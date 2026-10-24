import { useActionMutation, useActionQuery } from "@agent-native/core/client/hooks";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ProfileRow } from "@/lib/ufma";

export function meta() {
  return [{ title: "Perfil do recrutador — UFMA" }];
}

const RECRUITER_TYPES = ["Empresa", "Professor", "Liga Acadêmica", "Setor UFMA"];

export default function RecruiterProfileRoute() {
  const { data: recruiters, isLoading } = useActionQuery("list-profiles", { role: "recrutador" });
  const recruiter = recruiters?.[0];
  if (isLoading || !recruiter) return <p className="p-10 text-muted-foreground">Carregando...</p>;
  return <RecruiterProfileForm key={recruiter.id} profile={recruiter} />;
}

function RecruiterProfileForm({ profile }: { profile: ProfileRow }) {
  const [saved, setSaved] = useState(false);
  const update = useActionMutation("update-profile", {
    onSuccess: () => setSaved(true),
  });

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setSaved(false);
    update.mutate({
      id: profile.id,
      name: String(form.get("name") ?? ""),
      phone: String(form.get("phone") ?? ""),
      organization: String(form.get("organization") ?? ""),
      sector: String(form.get("sector") ?? ""),
      bio: String(form.get("bio") ?? ""),
    });
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <h1 className="text-2xl font-bold text-foreground">Perfil do recrutador</h1>
      <p className="mt-1 text-muted-foreground">Estas informações aparecem nas oportunidades que você divulga.</p>
      <form onSubmit={submit} className="mt-6 grid gap-6 rounded-xl border border-border bg-card p-6">
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-2 text-base font-semibold text-foreground">Identificação</legend>
          <div className="grid gap-1.5"><Label htmlFor="name">Nome do responsável</Label><Input id="name" name="name" defaultValue={profile.name} required /></div>
          <div className="grid gap-1.5"><Label htmlFor="email">E-mail</Label><Input id="email" value={profile.email} readOnly disabled /></div>
          <div className="grid gap-1.5"><Label htmlFor="organization">Empresa, professor ou liga</Label><Input id="organization" name="organization" defaultValue={profile.organization} /></div>
          <div className="grid gap-1.5">
            <Label htmlFor="sector">Tipo de recrutador</Label>
            <select id="sector" name="sector" defaultValue={profile.sector} className="h-10 rounded-md border border-input bg-background px-3 text-foreground">
              <option value="">Selecione</option>
              {RECRUITER_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          <div className="grid gap-1.5"><Label htmlFor="phone">Telefone</Label><Input id="phone" name="phone" defaultValue={profile.phone} /></div>
        </fieldset>
        <div className="grid gap-1.5">
          <Label htmlFor="bio">Sobre a organização</Label>
          <Textarea id="bio" name="bio" rows={4} defaultValue={profile.bio} />
        </div>
        <div className="flex items-center gap-4">
          <Button type="submit" disabled={update.isPending}>{update.isPending ? "Salvando..." : "Salvar perfil"}</Button>
          {saved ? <p role="status" className="text-sm text-muted-foreground">Perfil salvo.</p> : null}
          {update.isError ? <p role="alert" className="text-sm text-[hsl(var(--ufma-crimson))]">{update.error.message}</p> : null}
        </div>
      </form>
    </div>
  );
}
