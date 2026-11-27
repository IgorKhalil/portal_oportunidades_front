import { useState } from "react";
import { useAdminUsers, useSetUserSuspension } from "@/hooks/use-portal-data";
import { usePortalSession } from "@/hooks/use-portal-session";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const roleLabels: Record<string, string> = { STUDENT: "Aluno", RECRUITER: "Recrutador", ADMIN: "Administrador" };
export function meta() { return [{ title: "Usuários — UFMA" }]; }

export default function AdminUsersRoute() {
  const [page, setPage] = useState(0);
  const users = useAdminUsers(page);
  const setSuspension = useSetUserSuspension();
  const { session } = usePortalSession();
  return <main className="mx-auto max-w-6xl px-6 py-8">
    <h1 className="text-2xl font-bold text-foreground">Usuários</h1>
    {users.isPending ? <p className="mt-6 text-muted-foreground">Carregando...</p> : null}
    {users.isError ? <p role="alert" className="mt-6 text-destructive">{users.error.message}</p> : null}
    {users.data ? <div className="mt-5 overflow-x-auto rounded-xl border border-border bg-card">
      <Table>
        <TableHeader><TableRow><TableHead>Nome</TableHead><TableHead>E-mail</TableHead><TableHead>Papéis</TableHead><TableHead>Situação</TableHead><TableHead>Ação</TableHead></TableRow></TableHeader>
        <TableBody>{users.data.content.map((user) => <TableRow key={user.id}>
          <TableCell className="font-medium">{user.name}</TableCell>
          <TableCell>{user.email}</TableCell>
          <TableCell><div className="flex flex-wrap gap-1">{user.roles.map((role) => <Badge key={role} variant="outline">{roleLabels[role] ?? role}</Badge>)}</div></TableCell>
          <TableCell><Badge variant={user.active ? "secondary" : "destructive"}>{user.active ? "Ativa" : "Suspensa"}</Badge></TableCell>
          <TableCell><Button size="sm" variant={user.active ? "destructive" : "outline"} disabled={setSuspension.isPending || (user.active && user.id === session?.id)} title={user.active && user.id === session?.id ? "Não é possível suspender sua própria conta" : undefined} onClick={() => setSuspension.mutate({ userId: user.id, suspended: user.active })}>{user.active ? user.id === session?.id ? "Sua conta" : "Suspender" : "Reativar"}</Button></TableCell>
        </TableRow>)}</TableBody>
      </Table>
      {!users.data.content.length ? <p className="p-6 text-center text-muted-foreground">Nenhum usuário encontrado.</p> : null}
    </div> : null}
    <div className="mt-4 flex gap-2">
      <Button variant="outline" disabled={!users.data || users.data.first || users.isFetching} onClick={() => setPage((value) => value - 1)}>Página anterior</Button>
      <Button variant="outline" disabled={!users.data || users.data.last || users.isFetching} onClick={() => setPage((value) => value + 1)}>Próxima página</Button>
    </div>
    {setSuspension.isError ? <p role="alert" className="mt-4 text-sm text-destructive">{setSuspension.error.message}</p> : null}
  </main>;
}
