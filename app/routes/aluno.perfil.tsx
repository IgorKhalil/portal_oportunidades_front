import { useStudentProfile, useUpdateStudentProfile } from "@/hooks/use-portal-data";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ProfileRow } from "@/lib/ufma";

export function meta() {
  return [{ title: "Meu perfil — UFMA" }];
}

export default function StudentProfileRoute() {
  const { data: student, isLoading, isError, error } = useStudentProfile();
  if (isLoading || (!student && !isError)) return <p className="p-10 text-muted-foreground">Carregando...</p>;
  if (isError) return <p role="alert" className="p-10 text-destructive">{error.message}</p>;
  if (!student) return <p className="p-10 text-muted-foreground">Perfil de aluno indisponível.</p>;
  return <StudentProfileForm key={student.id} profile={student} />;
}

function StudentProfileForm({ profile }: { profile: ProfileRow }) {
  const [saved, setSaved] = useState(false);
  const update = useUpdateStudentProfile({
    onSuccess: () => setSaved(true),
  });

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setSaved(false);
    update.mutate({
          registrationNumber: profile.registrationNumber ?? "",
          semester: profile.semester ?? null,
      phone: String(form.get("phone") ?? ""),
      course: String(form.get("course") ?? ""),
      summary: String(form.get("bio") ?? ""),
      skills: String(form.get("skills") ?? ""),
          interests: profile.interests ?? "",
          experiences: profile.experiences ?? [],
    });
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <h1 className="text-2xl font-bold text-foreground">Meu perfil de estudante</h1>
      <p className="mt-1 text-muted-foreground">Essas informações são usadas nas suas candidaturas e no currículo.</p>
      <form onSubmit={submit} className="mt-6 grid gap-6 rounded-xl border border-border bg-card p-6">
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-2 text-base font-semibold text-foreground">Dados pessoais e contato</legend>
          <div className="grid gap-1.5"><Label htmlFor="name">Nome completo</Label><Input id="name" value={profile.name} readOnly disabled /></div>
          <div className="grid gap-1.5"><Label htmlFor="email">E-mail institucional</Label><Input id="email" value={profile.email} readOnly disabled /></div>
          <div className="grid gap-1.5"><Label htmlFor="registrationNumber">Matrícula</Label><Input id="registrationNumber" value={profile.registrationNumber ?? ""} readOnly disabled /></div>
          <div className="grid gap-1.5"><Label htmlFor="phone">Telefone</Label><Input id="phone" name="phone" defaultValue={profile.phone} /></div>
        </fieldset>
        <fieldset className="grid gap-4">
          <legend className="mb-2 text-base font-semibold text-foreground">Formação acadêmica, experiências e habilidades</legend>
          <div className="grid gap-1.5"><Label htmlFor="course">Curso</Label><Input id="course" name="course" defaultValue={profile.course} /></div>
          <div className="grid gap-1.5"><Label htmlFor="bio">Resumo e experiências</Label><Textarea id="bio" name="bio" rows={4} defaultValue={profile.bio} /></div>
          <div className="grid gap-1.5"><Label htmlFor="skills">Habilidades (separadas por vírgula)</Label><Input id="skills" name="skills" defaultValue={profile.skills} /></div>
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
