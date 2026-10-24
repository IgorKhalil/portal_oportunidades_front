import { useActionQuery } from "@agent-native/core/client/hooks";
import { IconSearch } from "@tabler/icons-react";
import { useMemo, useState } from "react";

import { OpportunityCard } from "@/components/ufma/opportunity-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  MODALITIES,
  daysUntil,
  matchesBoolean,
  similarityScore,
} from "@/lib/ufma";

export function meta() {
  return [{ title: "Oportunidades — UFMA" }];
}

export default function PublicOpportunitiesRoute() {
  const { data: opportunities = [], isLoading } = useActionQuery(
    "list-opportunities",
    { status: "aberta" },
  );
  const [search, setSearch] = useState("");
  const [modality, setModality] = useState("");
  const [area, setArea] = useState("");
  const [location, setLocation] = useState("");
  const [period, setPeriod] = useState("");
  const [booleanQuery, setBooleanQuery] = useState("");
  const [semanticQuery, setSemanticQuery] = useState("");

  const results = useMemo(() => {
    const term = search.trim().toLowerCase();
    const filtered = opportunities.filter((o) => {
      const text = `${o.title} ${o.institution} ${o.area} ${o.description} ${o.requirements} ${o.modality}`;
      if (term && !text.toLowerCase().includes(term)) return false;
      if (modality && o.modality !== modality) return false;
      if (area && !o.area.toLowerCase().includes(area.toLowerCase())) return false;
      if (location && !o.location.toLowerCase().includes(location.toLowerCase())) return false;
      if (period) {
        const days = daysUntil(o.deadline);
        if (days < 0 || days > Number(period)) return false;
      }
      return matchesBoolean(text, booleanQuery);
    });
    if (!semanticQuery.trim()) return filtered;
    return filtered
      .map((o) => ({
        o,
        score: similarityScore(
          `${o.title} ${o.area} ${o.description} ${o.requirements}`,
          semanticQuery,
        ),
      }))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((r) => r.o);
  }, [opportunities, search, modality, area, location, period, booleanQuery, semanticQuery]);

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
              <IconSearch size={18} className="ml-2 text-muted-foreground" aria-hidden="true" />
              <input
                id="search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por título, instituição ou área"
                className="h-9 flex-1 bg-transparent px-1 text-sm text-slate-900 outline-none"
              />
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
                {MODALITIES.map((m) => (
                  <option key={m} value={m}>{m}</option>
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
            <div className="grid gap-1.5">
              <Label htmlFor="f-boolean">Busca booleana</Label>
              <Input id="f-boolean" value={booleanQuery} onChange={(e) => setBooleanQuery(e.target.value)} placeholder="react AND (estágio OR bolsa)" />
              <p className="text-xs text-muted-foreground">Use AND, OR e NOT. Ex.: python AND NOT remoto</p>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="f-semantic">Busca por similaridade</Label>
              <Input id="f-semantic" value={semanticQuery} onChange={(e) => setSemanticQuery(e.target.value)} placeholder="Ex.: interface acessível" />
              <p className="text-xs text-muted-foreground">Ordena por proximidade de termos com o seu texto.</p>
            </div>
          </div>
        </aside>

        <section aria-labelledby="results-title">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 id="results-title" className="text-xl font-semibold text-foreground">Oportunidades abertas</h2>
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {isLoading ? "Carregando..." : `${results.length} encontradas`}
            </p>
          </div>
          {!isLoading && results.length === 0 ? (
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
        </section>
      </div>
    </div>
  );
}
