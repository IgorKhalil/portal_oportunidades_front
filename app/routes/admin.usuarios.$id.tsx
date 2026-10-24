import { useActionMutation, useActionQuery } from "@agent-native/core/client/hooks";
import { useState } from "react";
import { Link, useParams } from "react-router";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { PROFILE_ROLE_LABEL, type ProfileRow } from "@/lib/ufma";

export function meta() {
  return [{ title: "Gerenciar usuário — UFMA" }];
}

export default function AdminUserRoute() {
  const { id = "" } = useParams();
  const { data: users, isLoading } = useActionQuery("list-profiles", {});
  const user = users?.find((u) => u.id === id);

  if (isLoading) return <p className="p-10 text-muted-foreground">Carregando...</p>;
  if (!user) return <p className="p-10 text-foreground">Usuário não encontrado.</p>;
  return <UserForm key={user.id} user={user} />;
}

function UserForm({ user }: { user: ProfileRow }) {
  const [role, setRole] = useState(user.role);
  const [active, setActive] = useState(user.status === "ativo");
  const [saved, setSaved] = useState(false);
  const update = useActionMutation("update-profile", {
    onSuccess: () => setSaved(true),
  });

  const save = () => {
    setSaved(false);
    update.mutate({
      id: user.id,
      role: role as "aluno" | "recrutador" | "administrador",
      status: active ? "ativo" : user.status === "pendente" ? "pendente" : "suspenso",
    });
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <Link to="/admin/usuarios" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
        ← Voltar à lista de usuários
      </Link>
      <h1 className="mt-3 text-2xl font-bold text-foreground">{user.name}</h1>
      <p className="text-muted-foreground">{user.email}</p>

      <div className="mt-6 grid gap-6 rounded-xl border border-border bg-card p-6">
        <div className="grid gap-1.5">
          <Label htmlFor="role">Papel e permissões</Label>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value as ProfileRow["role"])}
            className="h-10 rounded-md border border-input bg-background px-3 text-foreground"
          >
            {Object.entries(PROFILE_ROLE_LABEL).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-lg border border-border p-4">
          <div>
            <Label htmlFor="active" className="text-base font-semibold">Conta ativa</Label>
            {user.status === "pendente" && !active ? <p className="text-sm font-medium text-foreground">Cadastro pendente de revisão administrativa.</p> : null}
            <p className="text-sm text-muted-foreground">
              {user.status === "pendente" && !active ? "O cadastro aguarda revisão administrativa." : active ? "O usuário pode acessar a plataforma." : "Acesso suspenso até nova ativação."}
            </p>
          </div>
          <Switch id="active" checked={active} onCheckedChange={setActive} />
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Button onClick={save} disabled={update.isPending}>
            {update.isPending ? "Salvando..." : "Salvar alterações"}
          </Button>
          {saved ? <p role="status" className="text-sm text-muted-foreground">Alterações salvas.</p> : null}
          {update.isError ? <p role="alert" className="text-sm text-[hsl(var(--ufma-crimson))]">{update.error.message}</p> : null}
        </div>
      </div>
    </div>
  );
}
