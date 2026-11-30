import { useActionMutation, useActionQuery } from "@agent-native/core/client/hooks";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { type ModalityRow } from "@/lib/ufma";

export function meta() {
    return [{ title: "Modalidades — UFMA" }];
}

export default function AdminModalitiesRoute() {
    const { data, isLoading } = useActionQuery("list-modalities", {});
    const modalities = (data ?? []) as ModalityRow[];
    const [editing, setEditing] = useState<ModalityRow | null>(null);

    const create = useActionMutation("create-modality");
    const update = useActionMutation("update-modality", {
        onSuccess: () => setEditing(null),
    });
    const remove = useActionMutation("delete-modality");

    const saving = create.isPending || update.isPending;
    const error = create.error ?? update.error ?? remove.error;

    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = e.currentTarget;
        const name = String(new FormData(form).get("name") ?? "").trim();
        if (!name) return;
        if (editing) {
            update.mutate({ id: editing.id, name });
        } else {
            create.mutate({ name }, { onSuccess: () => form.reset() });
        }
    };

    return (
        <div className="mx-auto max-w-6xl px-6 py-8">
            <h1 className="text-2xl font-bold text-foreground">Modalidades</h1>
            <p className="mt-1 text-muted-foreground">
                Gerencie as modalidades disponíveis para as oportunidades.
            </p>

            <form
                key={editing?.id ?? "nova"}
                onSubmit={submit}
                className="mt-6 flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-4"
            >
                <div className="grid min-w-64 flex-1 gap-1.5">
                    <Label htmlFor="name">{editing ? "Renomear modalidade" : "Nova modalidade"}</Label>
                    <Input id="name" name="name" defaultValue={editing?.name} required />
                </div>
                <Button type="submit" disabled={saving}>
                    {saving ? "Salvando..." : editing ? "Salvar alterações" : "Adicionar"}
                </Button>
                {editing ? (
                    <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                        Cancelar
                    </Button>
                ) : null}
            </form>

            {error ? (
                <p role="alert" className="mt-3 text-sm text-[hsl(var(--ufma-crimson))]">
                    {error.message}
                </p>
            ) : null}

            {isLoading ? (
                <p className="mt-8 text-muted-foreground">Carregando...</p>
            ) : (
                <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-card">
                    <Table>
                        <caption className="sr-only">Modalidades cadastradas</caption>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nome</TableHead>
                                <TableHead>Gerenciar</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {modalities.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={2} className="text-center text-muted-foreground">
                                        Nenhuma modalidade cadastrada.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                modalities.map((m) => (
                                    <TableRow key={m.id}>
                                        <TableCell className="font-semibold text-foreground">{m.name}</TableCell>
                                        <TableCell>
                                            <div className="flex gap-2">
                                                <Button size="sm" variant="outline" onClick={() => setEditing(m)}>
                                                    Editar
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={remove.isPending}
                                                    onClick={() => {
                                                        if (window.confirm(`Excluir a modalidade "${m.name}"?`)) {
                                                            remove.mutate({ id: m.id });
                                                        }
                                                    }}
                                                >
                                                    Excluir
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            )}
        </div>
    );
}