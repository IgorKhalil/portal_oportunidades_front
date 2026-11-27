# Guia de desenvolvimento — UFMA Oportunidades

## Stack

- React 19 e React Router em framework mode.
- Vite e Tailwind CSS.
- TanStack Query para cache, consultas e mutações.
- Backend Spring Boot como fonte dos dados e da sessão.

## Comandos

- `pnpm dev`: servidor local em `http://localhost:8080`.
- `pnpm build`: build client e SSR.
- `pnpm start`: executa o build de produção.
- `pnpm typecheck`: valida os tipos TypeScript.

## Organização do código

- `app/routes/` contém páginas React Router e `api.portal-auth.$.ts`, a rota proxy para o backend.
- `app/services/` contém funções HTTP agrupadas por domínio. Use `api.get`, `api.post`, `api.put`, `api.patch` e `api.delete` em vez de chamar `fetch` nas páginas.
- `app/hooks/use-portal-data.ts` contém hooks TanStack Query para consultar e alterar dados do backend.
- `app/hooks/use-portal-session.ts` valida a sessão por `/api/auth/me` através do proxy.
- `app/components/` contém layout e componentes de interface próprios do app.

## Integração com o backend

`PORTAL_BACKEND_URL` define o endereço alcançado pelo servidor React Router. O proxy aceita somente os caminhos de API usados pelo app, repassa apenas cookies de sessão/CSRF e encaminha o token CSRF em mutações. Não coloque tokens ou cookies em logs nem no bundle do cliente.

Os dados da aplicação vêm do Spring. Nas telas, use o service do domínio e o hook correspondente em vez de fazer chamadas HTTP diretas. Ao integrar um endpoint novo, atualize o service e o hook/página que o consome.

## Interface

Preserve a identidade visual existente em `app/global.css`. Os controles em `app/components/ui/` são componentes locais construídos sobre Radix UI e Tailwind.
