import { useActionMutation, useActionQuery } from "@agent-native/core/client/hooks";
import { IconPlus, IconTrash } from "@tabler/icons-react";
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MODALITIES } from "@/lib/ufma";

export function meta() {
  return [{ title: "Nova oportunidade — UFMA" }];
}

const DEFAULT_STAGES = ["Análise curricular", "Entrevista", "Resultado"];

export default function NewOpportunityRoute() {
  const navigate = useNavigate();
  const { data: recruiters } = useActionQuery("list-profiles", { role: "recrutador" });
  const recruiter = recruiters?.[0];
  const [stages, setStages] = useState<string[]>(DEFAULT_STAGES);
  const create = useActionMutation("create-opportunity", {
    onSuccess: () => navigate("/recrutador/oportunidades"),
  });

  const updateStage = (index: number, value: string) =>
    setStages((current) => current.map((s, i) => (i === index ? value : s)));
  const removeStage = (index: number) =>
    setStages((current) => current.filter((_, i) => i !== index));

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (key: string) => String(form.get(key) ?? "").trim();
    create.mutate({
      title: text("title"),
      institution: text("institution"),
      recruiter: recruiter?.name ?? text("recruiter"),
      modality: text("modality"),
      area: text("area"),
      location: text("location"),
      deadline: text("deadline"),
      slots: Number(text("slots")),
      compensation: text("compensation"),
      description: text("description"),
      requirements: text("requirements"),
      stages: stages.map((s) => s.trim()).filter(Boolean),
    });
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <h1 className="text-2xl font-bold text-foreground">Nova oportunidade</h1>
      <p className="mt-1 text-muted-foreground">
        Após o envio, a oportunidade fica pendente até a aprovação de um administrador.
      </p>
      <form onSubmit={submit} className="mt-6 grid gap-6 rounded-xl border border-border bg-card p-6">
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-2 text-base font-semibold text-foreground">Informações gerais</legend>
          <div className="grid gap-1.5 sm:col-span-2"><Label htmlFor="title">Título</Label><Input id="title" name="title" required /></div>
          <div className="grid gap-1.5"><Label htmlFor="institution">Instituição / unidade</Label><Input id="institution" name="institution" required /></div>
          <div className="grid gap-1.5"><Label htmlFor="area">Área</Label><Input id="area" name="area" required /></div>
          <div className="grid gap-1.5">
            <Label htmlFor="modality">Modalidade</Label>
            <select id="modality" name="modality" required defaultValue="" className="h-10 rounded-md border border-input bg-background px-3 text-foreground">
              <option value="" disabled>Selecione</option>
              {MODALITIES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div className="grid gap-1.5"><Label htmlFor="location">Localização</Label><Input id="location" name="location" required /></div>
          <div className="grid gap-1.5"><Label htmlFor="deadline">Prazo de inscrição</Label><Input id="deadline" name="deadline" type="date" required /></div>
          <div className="grid gap-1.5"><Label htmlFor="slots">Número de vagas</Label><Input id="slots" name="slots" type="number" min={1} defaultValue={1} required /></div>
          <div className="grid gap-1.5 sm:col-span-2"><Label htmlFor="compensation">Bolsa / remuneração</Label><Input id="compensation" name="compensation" placeholder="Ex.: R$ 700,00 mensais" /></div>
        </fieldset>

        <fieldset className="grid gap-4">
          <legend className="mb-2 text-base font-semibold text-foreground">Descrição</legend>
          <div className="grid gap-1.5"><Label htmlFor="description">Descrição completa</Label><Textarea id="description" name="description" rows={4} /></div>
          <div className="grid gap-1.5"><Label htmlFor="requirements">Requisitos</Label><Textarea id="requirements" name="requirements" rows={3} /></div>
        </fieldset>

        <fieldset className="grid gap-3">
          <legend className="mb-2 text-base font-semibold text-foreground">Etapas do processo seletivo</legend>
          <ol className="grid gap-2">
            {stages.map((stage, index) => (
              <li key={index} className="flex items-center gap-2">
                <span className="w-8 shrink-0 text-center font-semibold text-foreground">{index + 1}</span>
                <Label htmlFor={`stage-${index}`} className="sr-only">Nome da etapa {index + 1}</Label>
                <Input
                  id={`stage-${index}`}
                  value={stage}
                  onChange={(e) => updateStage(index, e.target.value)}
                  required
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label={`Remover etapa ${index + 1}`}
                  disabled={stages.length === 1}
                  onClick={() => removeStage(index)}
                >
                  <IconTrash size={16} />
                </Button>
              </li>
            ))}
          </ol>
          <div>
            <Button type="button" variant="outline" onClick={() => setStages((c) => [...c, ""])}>
              <IconPlus size={16} /> Adicionar etapa
            </Button>
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" disabled={create.isPending}>
            {create.isPending ? "Enviando..." : "Enviar para aprovação"}
          </Button>
          {create.isError ? <p role="alert" className="text-sm text-[hsl(var(--ufma-crimson))]">{create.error.message}</p> : null}
        </div>
      </form>
    </div>
  );
}
