import { useActionQuery } from "@agent-native/core/client/hooks";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export function meta() {
  return [{ title: "Gerador de currículo — UFMA" }];
}

const FIELDS = [
  { key: "name", label: "Nome" },
  { key: "email", label: "E-mail" },
  { key: "phone", label: "Telefone" },
  { key: "course", label: "Curso" },
  { key: "bio", label: "Resumo e experiências" },
  { key: "skills", label: "Habilidades" },
] as const;

type FieldKey = (typeof FIELDS)[number]["key"];

export default function CvGeneratorRoute() {
  const { data: students } = useActionQuery("list-profiles", { role: "aluno" });
  const student = students?.[0];
  const [selected, setSelected] = useState<Record<FieldKey, boolean>>({
    name: true, email: true, phone: true, course: true, bio: true, skills: true,
  });

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-6 py-8 lg:grid-cols-[320px_1fr]">
      <section className="h-fit rounded-xl border border-border bg-card p-5">
        <h1 className="text-xl font-bold text-foreground">Gerador de currículo</h1>
        <p className="mt-1 text-sm text-muted-foreground">Escolha os campos do seu perfil que entram no currículo.</p>
        <fieldset className="mt-5 grid gap-3">
          <legend className="sr-only">Campos do currículo</legend>
          {FIELDS.map((f) => (
            <div key={f.key} className="flex items-center gap-3">
              <Checkbox
                id={`cv-${f.key}`}
                checked={selected[f.key]}
                onCheckedChange={(v) => setSelected((s) => ({ ...s, [f.key]: v === true }))}
              />
              <Label htmlFor={`cv-${f.key}`}>{f.label}</Label>
            </div>
          ))}
        </fieldset>
        <Button className="mt-6 w-full" onClick={() => window.print()}>Baixar em PDF</Button>
        <p className="mt-2 text-xs text-muted-foreground">Use "Salvar como PDF" na janela de impressão.</p>
      </section>

      <section aria-label="Pré-visualização do currículo" className="rounded-xl border border-border bg-white p-10 text-slate-800 shadow-sm print:border-0 print:shadow-none">
        {student ? (
          <div className="mx-auto grid max-w-2xl gap-5">
            <header>
              {selected.name ? <h2 className="text-3xl font-bold text-[#071D41]">{student.name}</h2> : null}
              <p className="text-sm text-slate-500">
                {[selected.email && student.email, selected.phone && student.phone].filter(Boolean).join(" · ")}
              </p>
            </header>
            {selected.course ? (
              <section><h3 className="border-b border-[#0AB0AB] pb-1 font-semibold text-[#071D41]">Formação</h3><p className="mt-2">{student.course}</p></section>
            ) : null}
            {selected.bio ? (
              <section><h3 className="border-b border-[#0AB0AB] pb-1 font-semibold text-[#071D41]">Resumo e experiências</h3><p className="mt-2 whitespace-pre-line">{student.bio}</p></section>
            ) : null}
            {selected.skills ? (
              <section><h3 className="border-b border-[#0AB0AB] pb-1 font-semibold text-[#071D41]">Habilidades</h3><p className="mt-2">{student.skills}</p></section>
            ) : null}
          </div>
        ) : (
          <p className="text-slate-500">Carregando perfil...</p>
        )}
      </section>
    </div>
  );
}
