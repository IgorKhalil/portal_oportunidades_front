import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCatalogItems, useCreateCatalogItem, useUpdateCatalogItem } from "@/hooks/use-portal-data";
import type { CatalogCategory, CatalogItem } from "@/services/catalog-service";

export function meta() { return [{ title: "Catálogos — UFMA" }]; }

const groups: { category: CatalogCategory; title: string; help: string }[] = [
  { category: "OPPORTUNITY_MODALITY", title: "Modalidades de oportunidade", help: "Opções exibidas ao criar e filtrar oportunidades." },
  { category: "RECRUITER_TYPE", title: "Tipos de recrutador", help: "Opções exibidas no cadastro e perfil de recrutadores." },
];

export default function CatalogManagementRoute() {
  const [message, setMessage] = useState("");
  const create = useCreateCatalogItem();
  const update = useUpdateCatalogItem();
  async function add(event: FormEvent<HTMLFormElement>, category: CatalogCategory) {
    event.preventDefault();
    const target = event.currentTarget;
    const form = new FormData(target);
    setMessage("");
    try {
      await create.mutateAsync({ category, code: String(form.get("code") ?? "").trim().toUpperCase(), label: String(form.get("label") ?? "").trim() });
      target.reset();
      setMessage("Opção adicionada.");
    } catch { /* O estado de erro da mutação é mostrado abaixo. */ }
  }
  async function save(event: FormEvent<HTMLFormElement>, item: CatalogItem) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await update.mutateAsync({ category: item.category, code: item.code, label: String(form.get("label") ?? "").trim() });
      setMessage("Rótulo atualizado.");
    } catch { /* O estado de erro da mutação é mostrado abaixo. */ }
  }

  return <main className="mx-auto max-w-5xl px-6 py-8">
    <h1 className="text-2xl font-bold text-foreground">Catálogos</h1>
    <p className="mt-1 text-muted-foreground">Gerencie as opções usadas nos formulários do portal.</p>
    {message ? <p role="status" className="mt-4 text-sm text-muted-foreground">{message}</p> : null}
    {create.isError || update.isError ? <p role="alert" className="mt-4 text-sm text-destructive">{(create.error ?? update.error)?.message}</p> : null}
    <div className="mt-6 grid gap-6">
      {groups.map((group) => <CatalogSection key={group.category} {...group} onAdd={add} onSave={save} onToggle={async (item) => {
        try { await update.mutateAsync({ category: item.category, code: item.code, label: item.label, active: !item.active }); setMessage(item.active ? "Opção desativada." : "Opção reativada."); } catch { /* Erro exibido acima. */ }
      }} busy={create.isPending || update.isPending} />)}
    </div>
  </main>;
}

function CatalogSection({ category, title, help, onAdd, onSave, onToggle, busy }: {
  category: CatalogCategory; title: string; help: string;
  onAdd: (event: FormEvent<HTMLFormElement>, category: CatalogCategory) => void;
  onSave: (event: FormEvent<HTMLFormElement>, item: CatalogItem) => void;
  onToggle: (item: CatalogItem) => void; busy: boolean;
}) {
  const { data, isPending, isError } = useCatalogItems(category, true);
  return <section className="rounded-xl border border-border bg-card p-5">
    <h2 className="text-lg font-semibold text-foreground">{title}</h2><p className="mt-1 text-sm text-muted-foreground">{help}</p>
    <form className="mt-4 grid gap-3 rounded-lg bg-muted/40 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end" onSubmit={(event) => onAdd(event, category)}>
      <div className="grid gap-1.5"><Label htmlFor={`${category}-code`}>Código estável</Label><Input id={`${category}-code`} name="code" pattern="[A-Za-z][A-Za-z0-9_]*" placeholder="EXEMPLO" required /></div>
      <div className="grid gap-1.5"><Label htmlFor={`${category}-label`}>Nome exibido</Label><Input id={`${category}-label`} name="label" required /></div>
      <Button type="submit" disabled={busy}>Adicionar</Button>
    </form>
    {isPending ? <p className="mt-4 text-sm text-muted-foreground">Carregando opções...</p> : null}
    {isError ? <p role="alert" className="mt-4 text-sm text-destructive">Não foi possível carregar as opções.</p> : null}
    <ul className="mt-4 divide-y divide-border">{(data ?? []).map((item) => <li key={item.code} className="flex flex-wrap items-center gap-3 py-3">
      <span className="min-w-44 font-mono text-xs text-muted-foreground">{item.code}</span>
      <form onSubmit={(event) => onSave(event, item)} className="flex min-w-60 flex-1 gap-2">
        <Input aria-label={`Rótulo de ${item.code}`} name="label" defaultValue={item.label} required />
        <Button type="submit" variant="outline" disabled={busy}>Salvar</Button>
      </form>
      <Button type="button" variant="outline" disabled={busy} onClick={() => onToggle(item)}>{item.active ? "Desativar" : "Reativar"}</Button>
      <span className="w-16 text-right text-xs text-muted-foreground">{item.active ? "Ativo" : "Inativo"}</span>
    </li>)}</ul>
  </section>;
}
