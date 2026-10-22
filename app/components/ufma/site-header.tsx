import { IconLogout, IconUser } from "@tabler/icons-react";
import { NavLink, Link } from "react-router";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useDemoRole, setDemoRole } from "@/hooks/use-demo-role";
import { useHighContrast } from "@/hooks/use-high-contrast";
import { cn } from "@/lib/utils";
import { type DemoRole, NAV_BY_ROLE, ROLE_VIEW_LABEL } from "@/lib/ufma";

const ROLES = Object.keys(ROLE_VIEW_LABEL) as DemoRole[];

export function SiteHeader() {
  const role = useDemoRole();
  const contrast = useHighContrast();

  return (
    <header className="border-b border-border bg-[hsl(var(--ufma-navy))] text-[hsl(var(--ufma-navy-foreground))]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-6 py-3">
        <Link to="/" className="flex items-center gap-2 font-bold">
          <span className="bg-[hsl(var(--ufma-green))] flex h-9 w-9 items-center justify-center rounded-md bg-[hsl(var(--primary))] text-xs font-extrabold text-[hsl(var(--primary-foreground))]">
            UFMA
          </span>
          <span className="leading-tight">
            Oportunidades
            <span className="block text-[11px] font-normal opacity-80">
              Gestão e divulgação
            </span>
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
                  "whitespace-nowrap rounded-md px-3 py-2 text-sm hover:bg-white/10",
                  isActive && "bg-white/15 font-semibold",
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Switch
              id="high-contrast"
              checked={contrast.enabled}
              onCheckedChange={contrast.toggle}
            />
            <Label htmlFor="high-contrast" className="text-sm text-current">
              Alto contraste
            </Label>
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="demo-role" className="sr-only">
              Visualizar como
            </Label>
            <select
              id="demo-role"
              value={role}
              onChange={(e) => setDemoRole(e.target.value as DemoRole)}
              className="h-9 rounded-md border border-white/40 bg-transparent px-2 text-sm text-current [&>option]:text-black"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_VIEW_LABEL[r]}
                </option>
              ))}
            </select>
          </div>

          {role === "visitante" ? (
            <Button asChild variant="secondary" size="sm">
              <a href="/sign-in">Entrar</a>
            </Button>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Menu do perfil">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]">
                      {ROLE_VIEW_LABEL[role].charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel>{ROLE_VIEW_LABEL[role]}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to={NAV_BY_ROLE[role].find((i) => i.label === "Meu perfil")?.to ?? "/"}>
                    <IconUser size={16} aria-hidden="true" /> Perfil
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <a href="/_agent-native/auth/logout">
                    <IconLogout size={16} aria-hidden="true" /> Sair
                  </a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  );
}
