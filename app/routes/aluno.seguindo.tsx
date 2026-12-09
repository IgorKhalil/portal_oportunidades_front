import { Link } from "react-router";
import { useFollowingList, useSetRecruiterFollowing } from "@/hooks/use-portal-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CatalogLabel } from "@/components/ufma/catalog-label";

export function meta() { return [{ title: "Seguindo — UFMA" }]; }

export default function FollowingRoute() {
  const following = useFollowingList();
  const unfollow = useSetRecruiterFollowing();
  const followed = following.data ?? [];
  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <h1 className="text-2xl font-bold text-foreground">Recrutadores seguidos</h1>
      <p className="mt-2 text-sm text-muted-foreground">Seguir ativa os avisos de novas oportunidades nas suas notificações. Ao deixar de seguir, você deixa de receber novos avisos; os anteriores são preservados.</p>
      {following.isPending ? <p className="mt-6 text-sm text-muted-foreground">Carregando...</p> : null}
      {following.isError ? <p role="alert" className="mt-6 rounded-lg border border-dashed border-border p-5 text-sm text-muted-foreground">{following.error.message}</p> : null}
      {!following.isPending && !following.isError && followed.length === 0 ? <p className="mt-6 rounded-lg border border-dashed border-border p-6 text-muted-foreground">Você ainda não segue recrutadores.</p> : null}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {followed.map((recruiter) => (
          <Card key={recruiter.id}>
            <CardHeader>
              <Badge variant="outline" className="w-fit"><CatalogLabel category="RECRUITER_TYPE" code={recruiter.type} /></Badge>
              <CardTitle className="text-lg">{recruiter.name}</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-3">
              <Link className="text-sm text-primary underline" to={`/recrutador/perfil-publico/${recruiter.id}`}>Ver perfil</Link>
              <Button variant="outline" size="sm" disabled={unfollow.isPending} onClick={() => unfollow.mutate({ recruiterId: Number(recruiter.id), following: false })}>Deixar de seguir</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}
