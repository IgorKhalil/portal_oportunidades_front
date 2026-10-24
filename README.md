# Portal de Oportunidades UFMA

Plataforma para divulgação e acompanhamento de oportunidades acadêmicas e profissionais da Universidade Federal do Maranhão (UFMA). O portal reúne estágios, bolsas, iniciação científica (IC), iniciação tecnológica (IT) e ações de extensão, conectando alunos, recrutadores e administradores.

## Tecnologias utilizadas

- React Router v8 e React 19
- Vite
- Tailwind CSS 4 e shadcn/ui
- TypeScript
- Drizzle ORM
- PGlite (PostgreSQL local para desenvolvimento)
- `@agent-native/core`

## Recursos principais e acessibilidade

### Aluno

- Explorar oportunidades e consultar os detalhes de cada processo.
- Acompanhar candidaturas e o andamento das etapas seletivas.
- Manter perfil e currículo, além de seguir organizações.

### Recrutador

- Cadastrar oportunidades e definir as etapas do processo seletivo.
- Gerenciar candidatos e avançar selecionados entre as etapas.
- Ao avançar candidatos, os demais candidatos ainda não selecionados na mesma etapa são automaticamente marcados como reprovados. A interface exibe um alerta antes dessa ação.

### Administrador

- Analisar oportunidades pendentes de aprovação.
- Consultar e gerenciar usuários e oportunidades.

### Acessibilidade

- A interface oferece opção de **Alto contraste** para melhorar a legibilidade.
- Os fluxos usam estados e etapas identificados por texto, além de elementos visuais.

## Pré-requisitos

- Node.js **22.22 ou superior** (versão mínima definida pelo projeto).
- pnpm 10.14 (versão indicada no `package.json`), habilitado com Corepack.
- Git.

Habilite o pnpm via Corepack:

```bash
corepack enable
```

## Executar em desenvolvimento

1. Clone o repositório e acesse a pasta do projeto:

   ```bash
   git clone <URL_DO_REPOSITORIO>
   cd portal_oportunidades_front-main
   ```

2. Instale as dependências:

   ```bash
   pnpm install
   ```

3. Crie seu arquivo local de ambiente a partir do exemplo:

   ```bash
   cp .env.example .env
   ```

   No Windows PowerShell, use `Copy-Item .env.example .env`. O `.env.example` contém `PING_MESSAGE` e comentários sobre autenticação; não contém credenciais preenchidas. Para desenvolvimento local, a aplicação usa PGlite em `data/pglite` por padrão.

4. Execute as migrações do banco:

   ```bash
   pnpm db:migrate
   ```

5. Inicie o servidor de desenvolvimento:

   ```bash
   pnpm dev
   ```

O comando de desenvolvimento usa o Agent-Native/Vite. Por padrão, o servidor local inicia em **http://localhost:8080**; consulte a saída do terminal caso a porta esteja ocupada ou tenha sido configurada de outra forma.

## Comandos disponíveis

| Comando | Descrição |
| --- | --- |
| `pnpm dev` | Inicia a aplicação em modo de desenvolvimento. |
| `pnpm build` | Gera a versão compilada para produção (cliente, SSR e servidor Nitro). |
| `pnpm start` | Inicia a aplicação compilada para produção. |
| `pnpm db:migrate` | Aplica as migrações do banco de dados. |
| `pnpm typecheck` | Executa a verificação de tipos do projeto. |
| `pnpm test` | Executa os testes configurados pelo Vitest; o comando também permite execução sem arquivos de teste. |

## Build e produção

Gere o build e inicie o servidor de produção:

```bash
pnpm build
pnpm start
```

Em ambientes de produção, configure `DATABASE_URL` para apontar para um PostgreSQL persistente e execute as migrações antes de iniciar a aplicação. Se a autenticação estiver habilitada, configure `BETTER_AUTH_SECRET` por meio do ambiente seguro do deploy. Não versione valores secretos no repositório.

## Estrutura do projeto

- `app/routes/`: páginas e fluxos de aluno, recrutador, administrador e oportunidades.
- `app/components/`: componentes reutilizáveis da interface.
- `actions/`: operações de aplicação compartilhadas entre interface e agente.
- `server/`: plugins, serviços e acesso ao banco no servidor.
- `drizzle/`: esquema e migrações do banco de dados.
- `data/pglite/`: dados locais do PGlite durante o desenvolvimento.

## Variáveis de ambiente

Consulte `.env.example` para o modelo. A configuração local usa PGlite sem exigir `DATABASE_URL`. Em produção, use uma URL de PostgreSQL persistente; mantenha segredos, como `BETTER_AUTH_SECRET`, somente na configuração protegida do ambiente de execução.

## Dados de demonstração (branch `debug`)

As migrações incluem oportunidades, candidaturas em diferentes etapas e perfis fictícios para exercitar os fluxos do portal. Na branch `debug`, o `.env.example` desativa a autenticação somente para desenvolvimento local; depois de copiar esse arquivo e executar as migrações, escolha Aluno, Recrutador ou Administrador em **Visualizar como** no cabeçalho.

- Oportunidade `o7` (IC) tem candidatos em análise, entrevista, aprovados e reprovados. No modo Recrutador, selecione Lucas Ferreira e avance de fase para ver o alerta e testar a reprovação automática dos demais candidatos ainda em análise.
- A oportunidade `o8` aguarda aprovação administrativa.
- O perfil `p14` está pendente para exercitar a gestão de usuários.
- A oportunidade `o10` oferece outro funil de estágio para testar etapas adicionais.

Os dados são fictícios e ficam no banco PGlite local. `AUTH_DISABLED=true` é apenas para demonstração local; não use essa configuração em produção.
