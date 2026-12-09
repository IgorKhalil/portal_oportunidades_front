import { useUnreadNotificationCount } from "@/hooks/use-notifications";
import { IconBell, IconLogout, IconUser } from "@tabler/icons-react";
import { NavLink, Link } from "react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { usePortalSession, portalSignOut } from "@/hooks/use-portal-session";
import { useHighContrast } from "@/hooks/use-high-contrast";
import { profileService } from "@/services/profile-service";
import { cn } from "@/lib/utils";
import { type DemoRole, NAV_BY_ROLE, ROLE_VIEW_LABEL } from "@/lib/ufma";

export function SiteHeader() {
  const { role, roles, setSelected, session, status } = usePortalSession();
  const [logoutError, setLogoutError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const contrast = useHighContrast();
  const unread = useUnreadNotificationCount();
  const profileName = useQuery({
    queryKey: ["profile", "header-name", session?.id, role],
    enabled: Boolean(session && (role === "aluno" || role === "recrutador")),
    queryFn: async () => {
      if (!session) return "";
      return role === "aluno"
        ? (await profileService.student(session.id)).name
        : (await profileService.recruiter(session.id)).name;
    },
    staleTime: 5 * 60_000,
    retry: false,
  });
  const displayName = profileName.data || session?.email.split("@")[0] || ROLE_VIEW_LABEL[role];
  const avatarInitial = displayName.trim().charAt(0).toLocaleUpperCase("pt-BR");

  return (
    <header className="border-b border-border bg-card text-foreground">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-6 py-3">
        <Link to="/" className="flex min-w-0 items-center gap-3 font-bold">
          <img src="/logo_ufma.png" alt="Brasão da Universidade Federal do Maranhão" className="h-12 w-12 shrink-0 object-contain" />
          <span className="leading-tight">
            <span className="block text-xs font-bold uppercase tracking-wide text-[hsl(var(--ufma-ink))] sm:text-sm">Universidade Federal do Maranhão</span>
            <span className="mt-0.5 block text-xs font-medium text-muted-foreground">Portal de oportunidades</span>
          </span>
        </Link>

        <nav aria-label="Principal" className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
          {NAV_BY_ROLE[role].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                cn(
                  "whitespace-nowrap rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
                  isActive && "font-semibold text-primary",
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {session?.roles.includes("STUDENT") ? <Button asChild variant="ghost" size="sm"><Link to="/aluno/notificacoes" aria-label={`Notificações${unread.data ? `: ${unread.data.count} não lidas` : ""}`}><IconBell size={20} aria-hidden="true" /><span className="sr-only">Notificações</span>{unread.data && unread.data.count > 0 ? <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">{unread.data.count > 99 ? "99+" : unread.data.count}</span> : null}</Link></Button> : null}
          {roles.length > 1 && (
            <div className="flex items-center gap-2">
              <Label htmlFor="active-role" className="sr-only">Perfil ativo</Label>
              <select id="active-role" value={role} onChange={(e) => setSelected(e.target.value as DemoRole)} className="h-9 rounded-md border border-border bg-background px-2 text-sm text-foreground">
                {roles.map((r) => <option key={r} value={r}>{ROLE_VIEW_LABEL[r]}</option>)}
              </select>
            </div>
          )}

          {status === "loading" ? null : !session ? (
            <Button asChild size="sm">
              <Link to="/login">Entrar</Link>
            </Button>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label={`Menu do perfil de ${displayName}`}>
                  <Avatar className="h-10 w-10 ring-2 ring-[hsl(var(--ufma-gold))]">
                    <AvatarFallback className="bg-[hsl(var(--ufma-burgundy))] font-bold text-[hsl(var(--primary-foreground))]">
                      {avatarInitial}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="max-w-56 truncate">{displayName}<span className="block truncate text-xs font-normal text-muted-foreground">{session.email}</span></DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to={NAV_BY_ROLE[role].find((i) => i.label === "Meu perfil")?.to ?? "/"}>
                    <IconUser size={16} aria-hidden="true" /> Perfil
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuCheckboxItem checked={contrast.enabled} onCheckedChange={contrast.toggle}>
                  Modo de alto contraste
                </DropdownMenuCheckboxItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem disabled={loggingOut} onSelect={() => {
                  setLogoutError(""); setLoggingOut(true);
                  portalSignOut().catch((error: Error) => { setLogoutError(error.message); setLoggingOut(false); });
                }}>
                  <IconLogout size={16} aria-hidden="true" /> {loggingOut ? "Saindo..." : "Sair"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {logoutError && <p role="alert" className="text-sm text-white">{logoutError}</p>}
        </div>
      </div>
    </header>
  );
}
