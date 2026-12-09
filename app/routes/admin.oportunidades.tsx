import { useState } from "react";
import { useAdminOpportunities, useModerateOpportunity } from "@/hooks/use-portal-data";
import { OpportunityStatusBadge, ModalityTag } from "@/components/ufma/status-badges";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { OpportunityRow } from "@/lib/ufma";

export function meta() { return [{ title: "Gestão de oportunidades — UFMA" }]; }

export default function AdminOpportunitiesRoute() {
  const [page, setPage] = useState(0);
  const [removeTarget, setRemoveTarget] = useState<OpportunityRow | null>(null);
  const [removedIds, setRemovedIds] = useState<Set<string>>(() => new Set());
  const opportunities = useAdminOpportunities(page);
  const moderate = useModerateOpportunity();
  function remove() {
    if (!removeTarget) return;
    const id = removeTarget.id;
    moderate.mutate({ opportunityId: Number(id), action: "remove" }, { onSuccess: () => { setRemovedIds((current) => new Set(current).add(id)); setRemoveTarget(null); } });
  }
  return <main className="mx-auto max-w-6xl px-6 py-8">
    <h1 className="text-2xl font-bold text-foreground">Gestão de oportunidades</h1>
    {opportunities.isPending ? <p className="mt-6 text-muted-foreground">Carregando...</p> : null}
    {opportunities.isError ? <p role="alert" className="mt-6 text-destructive">{opportunities.error.message}</p> : null}
    {opportunities.data ? <div className="mt-5 overflow-x-auto rounded-xl border border-border bg-card">
      <Table>
        <TableHeader><TableRow><TableHead>Oportunidade</TableHead><TableHead>Recrutador</TableHead><TableHead>Modalidade</TableHead><TableHead>Status</TableHead><TableHead>Moderação</TableHead></TableRow></TableHeader>
        <TableBody>{opportunities.data.content.filter((opportunity: OpportunityRow) => !removedIds.has(opportunity.id)).map((opportunity: OpportunityRow) => <TableRow key={opportunity.id}>
          <TableCell className="font-medium">{opportunity.title}<span className="block text-xs text-muted-foreground">ID {opportunity.id}</span></TableCell>
          <TableCell>#{opportunity.recruiterId}</TableCell>
          <TableCell><ModalityTag modality={opportunity.modality} /></TableCell>
          <TableCell><OpportunityStatusBadge status={opportunity.status} /></TableCell>
          <TableCell><div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" disabled={opportunity.status !== "aberta" || moderate.isPending} onClick={() => moderate.mutate({ opportunityId: Number(opportunity.id), action: "close" })}>Encerrar</Button>
            <Button size="sm" variant="destructive" disabled={moderate.isPending} onClick={() => setRemoveTarget(opportunity)}>Remover</Button>
          </div></TableCell>
        </TableRow>)}</TableBody>
      </Table>
      {!opportunities.data.content.some((opportunity: OpportunityRow) => !removedIds.has(opportunity.id)) ? <p className="p-6 text-center text-muted-foreground">Nenhuma oportunidade encontrada.</p> : null}
    </div> : null}
    {opportunities.data ? <div className="mt-4 flex gap-2">
      <Button variant="outline" disabled={opportunities.data.first || opportunities.isFetching} onClick={() => setPage((value) => value - 1)}>Página anterior</Button>
      <Button variant="outline" disabled={opportunities.data.last || opportunities.isFetching} onClick={() => setPage((value) => value + 1)}>Próxima página</Button>
    </div> : null}
    {moderate.isError ? <p role="alert" className="mt-4 text-sm text-destructive">{moderate.error.message}</p> : null}
    <Dialog open={removeTarget !== null} onOpenChange={(open) => !open && setRemoveTarget(null)}>
      <DialogContent>
        <DialogHeader><DialogTitle>Remover oportunidade?</DialogTitle><DialogDescription>“{removeTarget?.title}” será removida da divulgação.</DialogDescription></DialogHeader>
        <DialogFooter><Button type="button" variant="outline" onClick={() => setRemoveTarget(null)}>Cancelar</Button><Button type="button" variant="destructive" disabled={moderate.isPending} onClick={remove}>{moderate.isPending ? "Removendo..." : "Confirmar remoção"}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  </main>;
}
