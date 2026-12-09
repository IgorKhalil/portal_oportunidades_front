import { useCatalogItems, useOwnedOpportunities, useUpdateOpportunity } from "@/hooks/use-portal-data";
import { type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { OpportunityRow } from "@/lib/ufma";

export function meta() {
  return [{ title: "Editar oportunidade — UFMA" }];
}

export default function EditOpportunityRoute() {
  const { id = "" } = useParams();
  const { data: opportunities, isPending: isLoading } = useOwnedOpportunities();

  if (isLoading) return <p className="p-10 text-muted-foreground">Carregando...</p>;

  const opp = opportunities?.find((o) => o.id === id && o.status === "rascunho");
  if (!opp) return <p className="p-10 text-foreground">Oportunidade não encontrada.</p>;

  return <EditOpportunityForm key={opp.id} opp={opp} />;
}

function EditOpportunityForm({ opp }: { opp: OpportunityRow }) {
  const modalities = useCatalogItems("OPPORTUNITY_MODALITY", true);
  const navigate = useNavigate();
  const update = useUpdateOpportunity({
    onSuccess: () => navigate("/recrutador/oportunidades"),
  });

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (key: string) => String(form.get(key) ?? "").trim();
    update.mutate({
      id: Number(opp.id),
      title: text("title"),
      modality: text("modality"),
      area: text("area"),
      location: text("location"),
      registrationEndsAt: text("deadline"),
      registrationStartsAt: text("registrationStartsAt"),
      slots: Number(text("slots")),
      description: text("description"),
      requirements: text("requirements"),
    });
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <Link to="/recrutador/oportunidades" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
        ← Voltar às oportunidades
      </Link>
      <h1 className="mt-3 text-2xl font-bold text-foreground">Editar oportunidade</h1>
      <p className="mt-1 text-muted-foreground">
        A API permite editar somente oportunidades em rascunho.
      </p>
      <form onSubmit={submit} className="mt-6 grid gap-6 rounded-xl border border-border bg-card p-6">
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-2 text-base font-semibold text-foreground">Informações gerais</legend>
          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="title">Título</Label>
            <Input id="title" name="title" defaultValue={opp.title} required />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="modality">Modalidade</Label>
            <select
              id="modality"
              name="modality"
              required
              defaultValue={opp.modality}
              className="h-10 rounded-md border border-input bg-background px-3 text-foreground"
            >
              {(modalities.data ?? []).map((m) => <option key={m.code} value={m.code} disabled={!m.active && m.code !== opp.modality}>{m.label}{m.active ? "" : " (inativa)"}</option>)}
            </select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="location">Localização</Label>
            <Input id="location" name="location" defaultValue={opp.location} required />
          </div>
          <div className="grid gap-1.5"><Label htmlFor="area">Área</Label><Input id="area" name="area" defaultValue={opp.area} /></div>
          <div className="grid gap-1.5">
            <Label htmlFor="registrationStartsAt">Início das inscrições</Label>
            <Input id="registrationStartsAt" name="registrationStartsAt" type="date" defaultValue={opp.registrationStartsAt.slice(0, 10)} required />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="deadline">Fim das inscrições</Label>
            <Input id="deadline" name="deadline" type="date" defaultValue={opp.deadline.slice(0, 10)} required />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="slots">Número de vagas</Label>
            <Input id="slots" name="slots" type="number" min={1} defaultValue={opp.slots} required />
          </div>
        </fieldset>

        <fieldset className="grid gap-4">
          <legend className="mb-2 text-base font-semibold text-foreground">Descrição</legend>
          <div className="grid gap-1.5">
            <Label htmlFor="description">Descrição completa</Label>
            <Textarea id="description" name="description" rows={4} defaultValue={opp.description} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="requirements">Requisitos</Label>
            <Textarea id="requirements" name="requirements" rows={3} defaultValue={opp.requirements} />
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" disabled={update.isPending}>
            {update.isPending ? "Salvando..." : "Salvar alterações"}
          </Button>
          <Button asChild variant="outline">
            <Link to="/recrutador/oportunidades">Cancelar</Link>
          </Button>
          {update.isError ? (
            <p role="alert" className="text-sm text-[hsl(var(--ufma-crimson))]">{update.error.message}</p>
          ) : null}
        </div>
      </form>
    </div>
  );
}
