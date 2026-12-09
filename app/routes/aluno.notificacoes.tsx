import { useState } from "react";
import { Link } from "react-router";
import { usePortalSession } from "@/hooks/use-portal-session";
import { useNotifications, useReadNotifications, useUnreadNotificationCount } from "@/hooks/use-notifications";
import { Button } from "@/components/ui/button";

export function meta() { return [{ title: "Notificações — UFMA" }]; }

export default function NotificationsRoute() {
  const { session, status } = usePortalSession();
  const [page, setPage] = useState(0);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const notifications = useNotifications(page, unreadOnly);
  const count = useUnreadNotificationCount();
  const read = useReadNotifications();

  if (status === "loading") return <p className="p-10">Carregando notificações...</p>;
  if (!session?.roles.includes("STUDENT")) return <p role="alert" className="p-10">Entre como aluno para consultar suas notificações.</p>;

  return <main className="mx-auto max-w-4xl px-6 py-8">
    <h1 className="text-2xl font-bold">Notificações</h1>
    <p className="mt-2 text-muted-foreground">Acompanhe os resultados das suas candidaturas e novas oportunidades de recrutadores que você segue.</p>
    <div className="my-5 flex flex-wrap items-center gap-4">
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={unreadOnly} onChange={(event) => { setUnreadOnly(event.target.checked); setPage(0); }} />Somente não lidas</label>
      <span className="text-sm" aria-live="polite">{count.data ? `${count.data.count} não lida(s)` : ""}</span>
      <Button variant="outline" disabled={read.isPending || !count.data?.count} onClick={() => read.mutate(undefined)}>Marcar todas como lidas</Button>
    </div>
    {notifications.isPending ? <p role="status">Carregando...</p> : null}
    {notifications.isError ? <div role="alert"><p>{notifications.error.message}</p><Button variant="outline" onClick={() => void notifications.refetch()}>Tentar novamente</Button></div> : null}
    {count.isError ? <p role="alert">{count.error.message}</p> : null}
    {read.isError ? <p role="alert" className="my-3 text-destructive">{read.error.message}</p> : null}
    {!notifications.isPending && !notifications.isError && !notifications.data?.items.length ? <p className="rounded-xl border p-6">{page > 0 ? "Não há notificações nesta página. Volte à página anterior." : unreadOnly ? "Você não tem notificações não lidas." : "Você ainda não tem notificações."}</p> : null}
    <ul className="grid gap-3">
      {notifications.data?.items.map((notification) => <li key={notification.id} className={`rounded-xl border p-5 ${notification.read ? "border-border bg-card" : "border-primary/40 bg-primary/5"}`}>
        <div className="flex flex-wrap items-start justify-between gap-2"><h2 className="font-semibold">{notification.title}{!notification.read ? <span className="ml-2 text-xs text-primary">Não lida</span> : null}</h2><time className="text-xs text-muted-foreground" dateTime={notification.sentAt}>{new Date(notification.sentAt).toLocaleString("pt-BR")}</time></div>
        <p className="mt-2 whitespace-pre-wrap break-words text-sm">{notification.message}</p>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          {notification.applicationId ? <Link className="text-sm font-semibold text-primary underline" to={`/aluno/candidatura/${notification.applicationId}`}>Acompanhar candidatura</Link>
            : notification.opportunityId && notification.opportunityAvailable ? <Link className="text-sm font-semibold text-primary underline" to={`/oportunidades/${notification.opportunityId}`}>Ver oportunidade</Link>
            : notification.kind === "OPPORTUNITY_PUBLISHED" ? <span className="text-sm text-muted-foreground">Esta oportunidade está encerrada ou indisponível.</span> : null}
          {!notification.read ? <Button variant="outline" size="sm" disabled={read.isPending} onClick={() => read.mutate(notification.id)}>Marcar como lida</Button> : null}
        </div>
      </li>)}
    </ul>
    <div className="mt-5 flex gap-2"><Button variant="outline" disabled={page === 0 || notifications.isFetching} onClick={() => setPage((value) => value - 1)}>Página anterior</Button><Button variant="outline" disabled={!notifications.data?.hasNext || notifications.isFetching} onClick={() => setPage((value) => value + 1)}>Próxima página</Button></div>
  </main>;
}
