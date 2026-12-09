import { useCatalogItems, usePublicOpportunities } from "@/hooks/use-portal-data";
import { IconAdjustments, IconSearch } from "@tabler/icons-react";
import { useState } from "react";

import { OpportunityCard } from "@/components/ufma/opportunity-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CatalogLabel } from "@/components/ufma/catalog-label";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {
  type OpportunityRow,
} from "@/lib/ufma";
import type { PublicOpportunityFilters } from "@/services/opportunity-service";

type SearchMode = "keywords" | "boolean" | "similarity";
interface SearchFilters {
  search: string;
  searchMode: SearchMode;
  modality: string;
  area: string;
  location: string;
  period: string;
}
const emptyFilters: SearchFilters = {
  search: "",
  searchMode: "keywords",
  modality: "",
  area: "",
  location: "",
  period: "",
};

export function meta() {
  return [{ title: "Oportunidades — UFMA" }];
}

export default function PublicOpportunitiesRoute() {
  const [cursors, setCursors] = useState<(string | undefined)[]>([undefined]);
  const [appliedFilters, setAppliedFilters] = useState<SearchFilters>(emptyFilters);
  const modalityCatalog = useCatalogItems("OPPORTUNITY_MODALITY");
  const remoteFilters: PublicOpportunityFilters = {
    cursor: cursors[cursors.length - 1],
    q: appliedFilters.search.trim() || undefined,
    modality: appliedFilters.modality || undefined,
    area: appliedFilters.area.trim() || undefined,
    location: appliedFilters.location.trim() || undefined,
  };
  if (appliedFilters.period) {
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const end = new Date(start); end.setDate(end.getDate() + Number(appliedFilters.period)); end.setHours(23, 59, 59, 999);
    remoteFilters.deadlineFrom = start.toISOString();
    remoteFilters.deadlineTo = end.toISOString();
  }
  const { data, isLoading, isError } = usePublicOpportunities(remoteFilters);
  const opportunities: OpportunityRow[] = data?.items ?? [];
  const [search, setSearch] = useState("");
  const [modality, setModality] = useState("");
  const [area, setArea] = useState("");
  const [location, setLocation] = useState("");
  const [period, setPeriod] = useState("");
  const [searchMode, setSearchMode] = useState<SearchMode>("keywords");

  function applyFilters() {
    setAppliedFilters({ search, searchMode, modality, area, location, period });
    setCursors([undefined]);
  }

  function clearFilters() {
    setSearch("");
    setSearchMode("keywords");
    setModality("");
    setArea("");
    setLocation("");
    setPeriod("");
    setAppliedFilters(emptyFilters);
    setCursors([undefined]);
  }

  const results = opportunities;

  return (
    <div>
      <section className="bg-[hsl(var(--ufma-navy))] text-white">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-[hsl(var(--ufma-gold))]">
            Universidade Federal do Maranhão
          </p>
          <h1 className="mt-2 max-w-2xl text-3xl font-bold md:text-4xl">
            Encontre estágios, iniciações e bolsas para a sua trajetória
          </h1>
          <p className="mt-3 max-w-2xl text-white/85">
            Oportunidades acadêmicas e profissionais publicadas por professores, ligas acadêmicas e empresas parceiras.
          </p>
          <div className="mt-6 max-w-xl">
            <Label htmlFor="search" className="sr-only">
              Buscar oportunidades
            </Label>
            <div className="flex items-center gap-2 rounded-lg bg-white p-1.5">
              <button type="button" aria-label="Aplicar busca" title="Aplicar busca" onClick={applyFilters} className="ml-2 rounded-sm text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ufma-green))]"><IconSearch size={18} aria-hidden="true" /></button>
              <form className="flex min-w-0 flex-1" onSubmit={(event) => { event.preventDefault(); applyFilters(); }}>
                <input
                  id="search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={searchMode === "boolean" ? "Ex.: estágio AND (dados OR pesquisa)" : searchMode === "similarity" ? "Descreva o tipo de oportunidade que procura" : "Buscar por título, instituição ou área"}
                  className="h-9 w-full bg-transparent px-1 text-sm text-slate-900 outline-none"
                />
              </form>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button type="button" aria-label={`Modo de busca: ${searchMode === "keywords" ? "palavras-chave" : searchMode === "boolean" ? "booleana" : "similaridade por texto completo"}`} title="Selecionar modo de busca" className="flex h-9 shrink-0 items-center justify-center gap-1 rounded-md px-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ufma-green))]">
                    <IconAdjustments size={18} aria-hidden="true" />
                    <span className="text-xs">{searchMode === "keywords" ? "Termos" : searchMode === "boolean" ? "Booleana" : "Similaridade"}</span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[min(22rem,calc(100vw-2rem))] p-2">
                  <DropdownMenuLabel>Modo de busca</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuRadioGroup value={searchMode} onValueChange={(value) => setSearchMode(value as SearchMode)}>
                    <DropdownMenuRadioItem value="keywords">Palavras-chave</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="boolean">Busca booleana</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="similarity">Similaridade (texto completo)</DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-6 px-6 py-8 lg:grid-cols-[280px_1fr]">
        <aside aria-label="Filtros avançados" className="h-fit rounded-xl border border-border bg-card p-5">
          <h2 className="text-base font-semibold text-foreground">Filtros avançados</h2>
          <div className="mt-4 grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="f-modality">Modalidade</Label>
              <select
                id="f-modality"
                value={modality}
                onChange={(e) => setModality(e.target.value)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">Todas</option>
                {(modalityCatalog.data ?? []).map((m) => (
                  <option key={m.code} value={m.code}>{m.label}</option>
                ))}
              </select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="f-area">Área</Label>
              <Input id="f-area" value={area} onChange={(e) => setArea(e.target.value)} placeholder="Ex.: Tecnologia" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="f-location">Localização</Label>
              <Input id="f-location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Ex.: São Luís" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="f-period">Prazo de inscrição</Label>
              <select
                id="f-period"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">Qualquer período</option>
                <option value="30">Próximos 30 dias</option>
                <option value="90">Próximos 90 dias</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2 border-t border-border pt-4">
              <Button type="button" onClick={applyFilters}>Aplicar filtros</Button>
              <Button type="button" variant="outline" onClick={clearFilters}>Limpar</Button>
            </div>
          </div>
        </aside>

        <section aria-labelledby="results-title">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 id="results-title" className="text-xl font-semibold text-foreground">Oportunidades abertas</h2>
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {isLoading || !data ? "Carregando..." : `${results.length} nesta página`}
            </p>
          </div>
          {isError ? (
            <p role="alert" className="rounded-xl border border-border bg-card p-6">Não foi possível carregar as oportunidades. Tente novamente em instantes.</p>
          ) : !isLoading && data && results.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
              <p className="font-semibold text-foreground">Nenhuma oportunidade encontrada</p>
              <p className="mt-1 text-sm text-muted-foreground">Ajuste os filtros para ver mais resultados.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-2">
              {results.map((opp) => (
                <OpportunityCard key={opp.id} opp={opp} />
              ))}
            </div>
          )}
          <div className="mt-5 flex items-center gap-3">
            <button className="rounded-md border px-4 py-2 disabled:opacity-50" disabled={cursors.length === 1 || isLoading} onClick={() => setCursors((current) => current.slice(0, -1))}>Página anterior</button>
            <button className="rounded-md border px-4 py-2 disabled:opacity-50" disabled={!data?.hasNext || !data.nextCursor || isLoading} onClick={() => data?.nextCursor && setCursors((current) => [...current, data.nextCursor!])}>Próxima página</button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">A busca e os filtros são aplicados no catálogo completo de oportunidades.</p>
        </section>
      </div>
    </div>
  );
}
