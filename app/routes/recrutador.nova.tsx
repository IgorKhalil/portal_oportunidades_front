import { useCatalogItems, useCreateOpportunity } from "@/hooks/use-portal-data";
import { type FormEvent } from "react";
import { useNavigate } from "react-router";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function meta() {
  return [{ title: "Nova oportunidade — UFMA" }];
}

export default function NewOpportunityRoute() {
  const navigate = useNavigate();
  const today = dateInputValue(new Date());
  const modalities = useCatalogItems("OPPORTUNITY_MODALITY");
  const create = useCreateOpportunity({
    onSuccess: () => navigate("/recrutador/oportunidades"),
  });

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (key: string) => String(form.get(key) ?? "").trim();
    create.mutate({
      title: text("title"),
      modality: text("modality"),
      area: text("area"),
      location: text("location"),
      registrationStartsAt: text("registrationStartsAt"),
      registrationEndsAt: text("deadline"),
      slots: Number(text("slots")),
      description: text("description"),
      requirements: text("requirements"),
    });
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <h1 className="text-2xl font-bold text-foreground">Nova oportunidade</h1>
      <p className="mt-1 text-muted-foreground">
        A oportunidade será criada como rascunho. Depois, você poderá publicá-la quando o recrutador estiver autorizado.
      </p>
      <form onSubmit={submit} className="mt-6 grid gap-6 rounded-xl border border-border bg-card p-6">
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-2 text-base font-semibold text-foreground">Informações gerais</legend>
          <div className="grid gap-1.5 sm:col-span-2"><Label htmlFor="title">Título</Label><Input id="title" name="title" required /></div>
          <div className="grid gap-1.5">
            <Label htmlFor="modality">Modalidade</Label>
            <select id="modality" name="modality" required defaultValue="" className="h-10 rounded-md border border-input bg-background px-3 text-foreground">
              <option value="" disabled>Selecione</option>
              {(modalities.data ?? []).map((m) => <option key={m.code} value={m.code}>{m.label}</option>)}
            </select>
          </div>
          <div className="grid gap-1.5"><Label htmlFor="location">Localização</Label><Input id="location" name="location" required /></div>
          <div className="grid gap-1.5"><Label htmlFor="area">Área</Label><Input id="area" name="area" placeholder="Ex.: Tecnologia" /></div>
          <div className="grid gap-1.5"><Label htmlFor="registrationStartsAt">Início das inscrições</Label><Input id="registrationStartsAt" name="registrationStartsAt" type="date" min={today} defaultValue={today} required /></div>
          <div className="grid gap-1.5"><Label htmlFor="deadline">Fim das inscrições</Label><Input id="deadline" name="deadline" type="date" required /></div>
          <div className="grid gap-1.5"><Label htmlFor="slots">Número de vagas</Label><Input id="slots" name="slots" type="number" min={1} defaultValue={1} required /></div>
        </fieldset>

        <fieldset className="grid gap-4">
          <legend className="mb-2 text-base font-semibold text-foreground">Descrição</legend>
          <div className="grid gap-1.5"><Label htmlFor="description">Descrição completa</Label><Textarea id="description" name="description" rows={4} required /></div>
          <div className="grid gap-1.5"><Label htmlFor="requirements">Requisitos</Label><Textarea id="requirements" name="requirements" rows={3} /></div>
        </fieldset>


        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" disabled={create.isPending}>
            {create.isPending ? "Salvando..." : "Salvar rascunho"}
          </Button>
          {create.isError ? <p role="alert" className="text-sm text-[hsl(var(--ufma-crimson))]">{create.error.message}</p> : null}
        </div>
      </form>
    </div>
  );
}

function dateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
