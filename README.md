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

## Acompanhamento da seleção

O recrutador acompanha as etapas fixas Em análise, Entrevista e Finalizado. Para
concluir a análise, as inscrições devem estar fechadas. Selecione candidatos nas
páginas da listagem e use **Revisar conclusão da etapa**: a prévia apresenta os nomes
que avançarão/serão aprovados e todos os que serão reprovados, inclusive em outras
páginas. Nenhum resultado muda antes da confirmação. Uma prévia expirada ou afetada
por mudanças exige nova revisão. Seleção vazia pede confirmação explícita para
reprovar todos os candidatos ativos da etapa.

O aluno consulta a etapa atual e o resultado da própria candidatura. O perfil do
candidato é consultado pelo recrutador por meio de uma candidatura da oportunidade,
sem endpoint público de alunos.

## Filtros de candidatos e notificações

A listagem de candidatos permite combinar nome, curso, intervalo inclusivo de
períodos e status. A busca usa o backend antes da paginação. Selecionados permanecem
marcados ao trocar de página ou filtro; a tela indica quantos estão fora da
visualização. Limpar filtros não limpa a seleção. A prévia de conclusão continua
incluindo todos os candidatos ativos da etapa.

Alunos acessam `/aluno/notificacoes` pelo sino do cabeçalho. A lista e a contagem de
não lidas são atualizadas periodicamente; é possível filtrar não lidas, marcar uma
ou todas como lidas e abrir a candidatura ou oportunidade relacionada.

Avisos são gerados quando o aluno avança para entrevista, é aprovado ou reprovado,
e quando um recrutador seguido publica uma nova oportunidade. Seguir ativa os
avisos automaticamente, sem retroatividade. Deixar de seguir interrompe avisos
futuros e preserva os anteriores. O MVP usa somente notificações dentro do sistema.
