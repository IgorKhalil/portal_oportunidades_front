import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import type { LinksFunction } from "react-router";
import { useState } from "react";
import { isRouteErrorResponse, useRouteError } from "react-router";

import { Layout as AppLayout } from "@/components/layout/Layout";
import { GlobalRequestErrors } from "@/components/global-request-errors";
import { APP_TITLE } from "@/lib/app-config";
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { reportGlobalRequestError } from "@/lib/errors";

import stylesheet from "./global.css?url";

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: stylesheet },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"
        />
        {/* guard:allow-raw-color - theme-color metadata requires a concrete browser-chrome color. */}
        <meta name="theme-color" content="#18181B" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="black-translucent"
        />
        <meta name="apple-mobile-web-app-title" content={APP_TITLE} />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="apple-touch-icon" href="/icon-180.svg" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function Root() {
  const [queryClient] = useState(() => new QueryClient({
    queryCache: new QueryCache({ onError: reportGlobalRequestError }),
    mutationCache: new MutationCache({ onError: reportGlobalRequestError }),
    defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
  }));
  return (
    <QueryClientProvider client={queryClient}>
      <GlobalRequestErrors />
      <AppLayout>
        <Outlet />
      </AppLayout>
    </QueryClientProvider>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error) && error.status === 404
    ? "Não encontramos esta página."
    : "Ocorreu um problema ao exibir esta página. Tente novamente.";
  return (
    <main className="mx-auto grid min-h-[60vh] max-w-xl content-center gap-3 px-6 py-10">
      <h1 className="text-2xl font-bold text-foreground">Não foi possível abrir esta página</h1>
      <p role="alert" className="text-muted-foreground">{message}</p>
      <a href="/" className="text-primary underline">Voltar ao início</a>
    </main>
  );
}
