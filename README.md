# Sistema GTI API
O Sistema GTI (Gerenciamento de Tecnologia da Informação) foi planejado para facilitar o gerenciamento dos serviços de suporte técnico e manutenção de equipamentos de informática, como computadores e impressoras. O sistema permite controlar o cadastro de clientes, registrar e acompanhar ordens de serviço, documentar problemas relatados, diagnósticos e soluções aplicadas, além de acompanhar o andamento dos atendimentos. Seu objetivo é organizar os processos de suporte técnico, centralizar informações e tornar o gerenciamento dos serviços mais eficiente.

## Empresa parceira
M-TECH ASSISTÊNCIA TÉCNICA EM T.I E IMPRESSORAS

## Integrantes

- Gustavo Henrique Alves Ferreira — CRUD de Clientes
- Mayk Pereira Gonçalves — CRUD de Ordens de Serviço

## Tecnologias

Node.js, Express, Prisma ORM 6, SQLite, bcryptjs e JSON Web Token (JWT).

## Requisitos

- Node.js instalado
- npm

## Instalação

1. Extraia o projeto.
2. Abra o terminal dentro da pasta `sistema-gti-api`.
3. Instale as dependências:

   ```bash
   npm install
   ```

4. Copie `.env.example` para `.env` e mantenha uma chave JWT própria. No Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

5. Crie o banco e gere o Prisma Client:

   ```bash
   npx prisma migrate dev --name init
   npx prisma generate
   ```

6. Inicie a API:

   ```bash
   npm run dev
   ```

A API ficará disponível em `http://localhost:3000`.

## Autenticação

Primeiro cadastre um usuário em `POST /api/auth/register`, depois faça login em `POST /api/auth/login`. Copie o campo `token` da resposta e envie nas rotas protegidas:

`Authorization: Bearer SEU_TOKEN`

As rotas de clientes e ordens de serviço exigem autenticação.

## Endpoints

### Autenticação (públicos)

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/auth/register` | Cadastrar usuário |
| POST | `/api/auth/login` | Realizar login e obter JWT |
| POST | `/api/auth/forgot-password` | Solicitar redefinição de senha |
| POST | `/api/auth/reset-password` | Redefinir senha com token |

### Clientes (protegidos por JWT)

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/clients` | Cadastrar cliente |
| GET | `/api/clients` | Listar clientes |
| GET | `/api/clients/:id` | Consultar cliente |
| PUT | `/api/clients/:id` | Atualizar cliente |
| DELETE | `/api/clients/:id` | Excluir cliente |

### Ordens de serviço (protegidas por JWT)

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/service-orders` | Abrir ordem |
| GET | `/api/service-orders` | Listar ordens |
| GET | `/api/service-orders/:id` | Consultar ordem |
| PUT | `/api/service-orders/:id` | Atualizar ordem |
| DELETE | `/api/service-orders/:id` | Excluir ordem |

### Status aceitos para ordem de serviço

`ABERTA`, `EM_ANALISE`, `AGUARDANDO_APROVACAO`, `EM_ANDAMENTO`, `CONCLUIDA`, `CANCELADA`.

## Recuperação de senha

Para permitir a demonstração acadêmica sem integração com serviço de e-mail, o endpoint `forgot-password` retorna o token na resposta. O token expira em 30 minutos, é armazenado no banco como hash e só pode ser utilizado uma vez. **Isso é uma facilidade exclusiva para testes; em produção, o token deve ser enviado por e-mail e nunca retornado na resposta HTTP.**

## Testes

A coleção Postman está em `docs/sistema-gti-api.postman_collection.json`. Importe-a no Postman. Execute primeiro cadastro e login; o token é salvo automaticamente na variável da coleção. Depois execute as requisições de clientes e ordens.
