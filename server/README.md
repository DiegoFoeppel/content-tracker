# Backend

API em Express + Drizzle + PostgreSQL.

## Como rodar
Requer Node 22 ou superior e PostgreSQL.

```powershell
npm install
```

```powershell
Copy-Item .env.example .env
```

Edite o `.env`: coloque a senha do PostgreSQL em `DATABASE_URL` e um `JWT_SECRET` aleatório (o comando está comentado no arquivo).

```powershell
npm run db:create
```

```powershell
npm run db:migrate
```

```powershell
npm run dev
```

A API sobe em `http://localhost:3333`.

## Scripts
| Script | O que faz |
| --- | --- |
| `dev` | Servidor com recarga automática |
| `typecheck` | Checa os tipos |
| `test` | Testes das regras de progresso (não precisam de banco) |
| `db:create` | Cria o banco do `DATABASE_URL` se não existir |
| `db:generate` | Gera uma migration a partir do schema |
| `db:migrate` | Aplica as migrations |
| `build` / `start` | Compila e roda a versão de produção |

## Como o código está organizado
```
src/
  routes/        URL -> controller
  controllers/   valida a entrada com Zod e responde
  services/      regras e queries Drizzle (sempre filtrando por userId)
  middlewares/   requireAuth e tratamento de erros
  lib/           sessão (JWT/cookie), regras de progresso, utilitários
  db/            schema, conexão e criação do banco
drizzle/         migrations geradas (versionadas)
```

## Fluxo de uma requisição
1. A rota passa por `requireAuth`, que lê o cookie `studyhub_session` e define `req.userId`.
2. O controller valida parâmetros e corpo. Erro de validação vira `400` com `fieldErrors`.
3. O service consulta o banco restrito ao usuário. Recurso de outra pessoa responde `404`.

Erros sempre têm o formato `{ "message": "...", "fieldErrors": { } }`.
