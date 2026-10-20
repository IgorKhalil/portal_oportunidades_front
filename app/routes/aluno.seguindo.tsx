import { useActionQuery } from "@agent-native/core/client/hooks";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function meta() {
  return [{ title: "Seguindo — UFMA" }];
}

export default function FollowingRoute() {
  const { data: followed = [] } = useActionQuery("list-followed", {});
  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <h1 className="text-2xl font-bold text-foreground">Recrutadores seguidos</h1>
      <p className="mt-1 text-muted-foreground">Empresas, professores, ligas acadêmicas e setores da UFMA que você acompanha.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {followed.map((f) => (
          <Card key={f.id}>
            <CardHeader>
              <Badge variant="outline" className="w-fit">{f.kind}</Badge>
              <CardTitle className="text-lg">{f.name}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">Área: {f.sector}</CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
