# Portal de Oportunidades UFMA — Guia de execução e implantação com IntelliJ IDEA

Este guia ensina, passo a passo, como configurar e executar o projeto completo (backend e frontend) no computador, utilizando o **IntelliJ IDEA** como ambiente de desenvolvimento e o **Docker** para gerenciamento dos serviços.

## 1. Repositórios do projeto

O projeto é composto por **duas aplicações independentes**, e cada uma possui seu próprio repositório no GitHub. Para avaliar o sistema completo, é necessário considerar os dois:

| Parte | O que é | Repositório | Branch |
|---|---|---|---|
| **Frontend** | Site (telas e interface do usuário) | [portal_oportunidades_front](https://github.com/IgorKhalil/portal_oportunidades_front/tree/development) | `development` |
| **Backend** | API (regras de negócio, autenticação e banco de dados) | [portal_oportunidades_back](https://github.com/davivinhas/portal_oportunidades_back/tree/dev) | `dev` |

O frontend não funciona sozinho: ele depende do backend para login, oportunidades e candidaturas. O backend, por sua vez, é somente uma API, sem telas além da documentação Swagger.

### 1.1 Clonando os repositórios

Você pode clonar os dois projetos pelo terminal integrado do IntelliJ ou pelo Git:

```bash
git clone -b development https://github.com/IgorKhalil/portal_oportunidades_front.git
git clone -b dev https://github.com/davivinhas/portal_oportunidades_back.git
```

Depois de clonar, você terá duas pastas independentes:

- `portal_oportunidades_front`
- `portal_oportunidades_back`

## 2. Visão geral da arquitetura

| Componente | Tecnologia | Porta local |
|---|---|---|
| Backend | Java 21, Spring Boot, JWT em cookie, Liquibase | 8080 |
| Banco de dados | PostgreSQL 17 | 5432 |
| Frontend | React 19, React Router (SSR), Vite, Tailwind | 3000 |
| Cache | Redis | 6379 |

O navegador só conversa com o frontend. O servidor do frontend possui uma rota-proxy (`/api/portal-auth/...`) que repassa as chamadas ao backend. Por isso, não é preciso configurar CORS.

Existem três tipos de usuário:

- **Estudante:** pode consultar oportunidades e realizar candidaturas.
- **Recrutador:** precisa ser autorizado por um administrador para publicar oportunidades.
- **Administrador:** gerencia as permissões e autoriza recrutadores.

## 3. Pré-requisitos

Antes de começar, instale os seguintes programas:

- **IntelliJ IDEA:** ambiente de desenvolvimento Java.
- **Java JDK 21:** necessário para executar o backend.
- **Git:** para clonar e atualizar os repositórios.
- **Docker Desktop:** responsável por executar os containers do projeto.
- **WSL 2:** necessário para a integração do Docker Desktop no Windows.

Opcionalmente, para executar o frontend sem Docker:

- **Node.js 22.23 ou superior.**
- **pnpm:** gerenciador de pacotes do frontend.

### 3.1 Configurando o IntelliJ IDEA

1. Abra o IntelliJ IDEA.
2. Selecione **File → Open**.
3. Localize a pasta `portal_oportunidades_back`.
4. Aguarde o IntelliJ identificar o projeto Maven e carregar suas dependências.
5. Acesse **File → Project Structure → Project**.
6. Confira se o SDK do projeto está configurado para Java 21.

Caso o IntelliJ solicite a configuração do JDK, selecione o Java 21 instalado.

Também é recomendável verificar se o Maven está utilizando o JDK correto:

**Settings → Build, Execution, Deployment → Build Tools → Maven → Runner**

Em **JRE**, selecione Java 21.

### 3.2 Verificando o Docker

Abra o terminal integrado do IntelliJ em **View → Tool Windows → Terminal** e execute:

```powershell
docker --version
docker compose version
```

Se os comandos retornarem as versões instaladas, o Docker está disponível.

Certifique-se também de que o Docker Desktop esteja aberto e em execução.

## 4. Rodando o projeto localmente

A ordem de execução é: **backend primeiro, criação do administrador depois e frontend por último**.

### 4.1 Configurando e executando o Backend

1. Abra a pasta `portal_oportunidades_back` no IntelliJ IDEA.
2. Localize o arquivo `.env.example` na raiz do projeto.
3. Crie uma cópia desse arquivo e renomeie para `.env`.
4. Abra o arquivo `.env` e configure o segredo JWT, com no mínimo 32 caracteres:

```ini
JWT_SECRET=coloque-aqui-uma-frase-longa-com-mais-de-32-caracteres
```

5. Salve o arquivo.

**Executando o backend com Docker pelo IntelliJ**

O projeto utiliza Docker Compose para iniciar o backend, o PostgreSQL e o Redis.

No IntelliJ, abra o terminal integrado e execute:

```powershell
docker compose up --build
```

Esse comando irá:

- Construir a imagem do backend.
- Iniciar o PostgreSQL.
- Iniciar o Redis.
- Executar a aplicação Spring Boot.

Aguarde aparecer no log uma mensagem semelhante a:

```text
Started PortalOportunidadesBackApplication
```

Na primeira execução, o banco de dados será configurado automaticamente pelas migrations do Liquibase.

Confirme o funcionamento abrindo:

http://localhost:8080/swagger-ui/index.html

**Observação:** acessar `http://localhost:8080` diretamente não mostra um site. Isso é normal, pois o backend é somente uma API.

### 4.2 Criando o primeiro administrador

Não existe uma tela de cadastro de administrador. Ele é criado uma única vez por meio de um comando executado no terminal integrado do IntelliJ.

Com o Docker Compose em execução, abra outra aba do terminal e execute:

```powershell
docker compose run --rm -it -e SPRING_DOCKER_COMPOSE_ENABLED=false app bootstrap-admin
```

O programa solicitará:

- Nome.
- E-mail.
- Senha.

A senha não aparece enquanto você digita. Isso é normal.

Ao finalizar, deverá aparecer uma mensagem semelhante a:

```text
Administrator created successfully (id=1)
```

O programa encerrará sozinho. Esse comportamento é esperado e não representa um erro.

**Importante:**

- O login utiliza o e-mail, não um nome de usuário.
- Se cadastrar uma senha incorreta ou esquecê-la, será necessário criar outro administrador utilizando outro e-mail.
- O administrador permanece salvo no banco de dados mesmo depois de reiniciar os containers.

### 4.3 Testando o login pelo Swagger

Com o backend em execução, acesse:

http://localhost:8080/swagger-ui/index.html

Para testar a autenticação:

**1. Gerar o token CSRF**

Localize:

`GET /api/auth/csrf`

Clique em **Try it out** e depois em **Execute**.

Copie o valor de `token` retornado na resposta, sem as aspas.

**2. Realizar o login**

Localize:

`POST /api/auth/login`

No campo de header `X-XSRF-TOKEN`, informe o token obtido anteriormente.

No corpo da requisição, informe:

```json
{
  "email": "o-email-do-admin",
  "password": "a-senha-do-admin"
}
```

Clique em **Execute**.

A resposta esperada é:

```text
204 No Content
```

O cookie de sessão será armazenado pelo navegador.

**3. Verificar a autenticação**

Execute:

`GET /api/auth/me`

A resposta deverá apresentar `ADMIN` no campo `roles`.

**Observação:** não utilize o botão **Authorize** do Swagger. A autenticação do sistema é realizada por meio de cookies.

### 4.4 Configurando e executando o Frontend

Com o backend funcionando, abra o segundo projeto no IntelliJ IDEA.

1. Selecione **File → Open**.
2. Localize a pasta `portal_oportunidades_front`.
3. Aguarde o carregamento dos arquivos e dependências.

Existem duas maneiras de executar o frontend.

**Opção A — Utilizando Docker (recomendada)**

Abra o terminal integrado na pasta do frontend e execute:

```powershell
docker compose up --build
```

Aguarde a construção da imagem e a inicialização do container.

Na primeira execução, aguarde a mensagem:

```text
bundling dependencies...
```

Acesse o sistema pelo navegador:

http://localhost:3000

**Atenção:** o terminal pode apresentar a porta `8080`, mas ela corresponde à porta interna do container. No computador, utilize sempre a porta `3000`.


