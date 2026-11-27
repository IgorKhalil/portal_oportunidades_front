import { useState } from "react";
import { useAdminPendingRecruiters, useAuthorizeRecruiter } from "@/hooks/use-portal-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CatalogLabel } from "@/components/ufma/catalog-label";

export function meta() { return [{ title: "Autorizar recrutadores — UFMA" }]; }

export default function RecruiterAuthorizationRoute() {
  const [page, setPage] = useState(0);
  const pending = useAdminPendingRecruiters(page);
  const authorize = useAuthorizeRecruiter();
  return <main className="mx-auto max-w-5xl px-6 py-8">
    <h1 className="text-2xl font-bold text-foreground">Recrutadores pendentes</h1>
    <p className="mt-1 text-muted-foreground">Revise as organizações antes de autorizar a publicação de oportunidades.</p>
    {pending.isPending ? <p className="mt-6 text-muted-foreground">Carregando...</p> : null}
    {pending.isError ? <p role="alert" className="mt-6 text-destructive">{pending.error.message}</p> : null}
    {!pending.isPending && !pending.isError && !pending.data?.content.length ? <p className="mt-6 rounded-lg border border-dashed border-border p-6 text-muted-foreground">Não há recrutadores aguardando autorização.</p> : null}
    <div className="mt-5 grid gap-4 md:grid-cols-2">
      {(pending.data?.content ?? []).map((recruiter) => <Card key={recruiter.id}>
        <CardHeader><CardTitle>{recruiter.name}{recruiter.organizationName ? ` — ${recruiter.organizationName}` : ""}</CardTitle></CardHeader>
        <CardContent className="flex items-center justify-between gap-4">
          <div><p className="text-sm text-muted-foreground"><CatalogLabel category="RECRUITER_TYPE" code={recruiter.type} /></p><p className="text-xs text-muted-foreground">ID {recruiter.id}</p></div>
          <Button disabled={authorize.isPending} onClick={() => authorize.mutate(recruiter.id)}>Autorizar</Button>
        </CardContent>
      </Card>)}
    </div>
    <div className="mt-5 flex gap-2">
      <Button variant="outline" disabled={page === 0 || pending.isFetching} onClick={() => setPage((value) => value - 1)}>Página anterior</Button>
      <Button variant="outline" disabled={!pending.data || pending.data.last || pending.isFetching} onClick={() => setPage((value) => value + 1)}>Próxima página</Button>
    </div>
    {authorize.isError ? <p role="alert" className="mt-4 text-sm text-destructive">{authorize.error.message}</p> : null}
  </main>;
}
