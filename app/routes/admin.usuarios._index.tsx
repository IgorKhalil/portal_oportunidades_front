import { useActionQuery } from "@agent-native/core/client/hooks";
import { IconArrowsSort } from "@tabler/icons-react";
import { useMemo, useState } from "react";
import { Link } from "react-router";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PROFILE_ROLE_LABEL, PROFILE_STATUS_LABEL } from "@/lib/ufma";

export function meta() {
  return [{ title: "Usuários — UFMA" }];
}

const PAGE_SIZE = 5;

export default function AdminUsersRoute() {
  const { data: users, isLoading } = useActionQuery("list-profiles", {});
  const [page, setPage] = useState(1);
  const [asc, setAsc] = useState(true);

  const sorted = useMemo(
    () => [...(users ?? [])].sort((a, b) => a.name.localeCompare(b.name, "pt-BR") * (asc ? 1 : -1)),
    [users, asc],
  );
  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const rows = sorted.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <h1 className="text-2xl font-bold text-foreground">Usuários cadastrados</h1>
      <p className="mt-1 text-muted-foreground">{sorted.length} usuários com seus papéis na plataforma.</p>

      {isLoading ? (
        <p className="mt-8 text-muted-foreground">Carregando...</p>
      ) : (
        <>
          <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-card">
            <Table>
              <caption className="sr-only">Usuários cadastrados</caption>
              <TableHeader>
                <TableRow>
                  <TableHead aria-sort={asc ? "ascending" : "descending"}>
                    <button type="button" className="flex items-center gap-1 font-semibold" onClick={() => setAsc((v) => !v)}>
                      Nome <IconArrowsSort size={14} aria-hidden />
                    </button>
                  </TableHead>
                  <TableHead>E-mail</TableHead>
                  <TableHead>Papel</TableHead>
                  <TableHead>Situação</TableHead>
                  <TableHead>Gerenciar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-semibold text-foreground">{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{PROFILE_ROLE_LABEL[user.role] ?? user.role}</TableCell>
                    <TableCell>
                      <Badge variant={user.status === "ativo" ? "secondary" : user.status === "pendente" ? "outline" : "destructive"}>
                        {PROFILE_STATUS_LABEL[user.status] ?? user.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button asChild size="sm" variant="outline">
                        <Link to={`/admin/usuarios/${user.id}`}>Gerenciar</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <nav aria-label="Paginação" className="mt-4 flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">Página {current} de {pageCount}</p>
            <div className="flex gap-2">
              <Button variant="outline" disabled={current <= 1} onClick={() => setPage(current - 1)}>Anterior</Button>
              <Button variant="outline" disabled={current >= pageCount} onClick={() => setPage(current + 1)}>Próxima</Button>
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
