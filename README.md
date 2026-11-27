# UFMA Oportunidades

Portal de oportunidades acadêmicas e profissionais para a comunidade UFMA. A interface usa React Router, com autenticação e dados integrados ao backend Spring Boot.

## Executar com Docker

Com o Docker Desktop iniciado, execute na pasta do projeto:

```bash
docker compose up --build
```

Acesse http://localhost:3000. O backend Spring deve estar rodando separadamente na porta 8080. O container o acessa por `http://host.docker.internal:8080`; use `PORTAL_BACKEND_DOCKER_URL` para definir outro endereço. O Compose inicia somente o frontend.

## Desenvolvimento local

```bash
corepack enable
pnpm install
pnpm dev
```

Abra http://localhost:8080. Configure `PORTAL_BACKEND_URL` no `.env` se o backend não estiver em `http://localhost:8080`. O servidor React Router encaminha as chamadas autenticadas e os cookies do backend pelo mesmo origin do frontend.

Use Node.js 22.23 ou mais recente.

## Organização

- `app/routes/`: páginas e rota proxy do backend.
- `app/services/`: contratos HTTP por domínio.
- `app/hooks/`: sessão e hooks de dados baseados em TanStack Query.
- `app/components/`: interface e componentes locais.
