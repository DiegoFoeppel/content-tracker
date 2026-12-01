# CLAUDE.md

Leia `.ai/SPEC.md` antes de implementar qualquer coisa.

## Stack
- Monorepo simples: `client/` e `server/`, cada um com seu `package.json` (npm).
- **Frontend:** React, Vite, TypeScript (strict), Tailwind CSS, shadcn/ui, TanStack Query v5, React Router.
- **Backend:** Node.js, Express, TypeScript, Drizzle ORM, PostgreSQL, Zod, `cookie-parser`, `jsonwebtoken`, `bcryptjs`.

## Regras de Arquitetura
- Backend em 3 camadas funcionais (sem classes para a lógica): `routes/` -> `controllers/` (validação Zod) -> `services/` (queries Drizzle).
- Toda query em `study_items` e `content_types` DEVE filtrar obrigatoriamente por `userId` do usuário autenticado.
- Frontend: estado de filtros sempre nos `searchParams` da URL; mutações invalidam a query key `["items"]` (e `["types"]` quando mexem em tipos) no TanStack Query.
- Nunca usar `any`. Validar variáveis de ambiente no boot com Zod.

## Fluxo de trabalho
- Commits pequenos, com mensagem curta em português (`feat(server): ...`, `docs: ...`).
- Ao concluir uma etapa, atualizar `.ai/TASKS.md`. Decisões que mudam o spec vão para `docs/DECISOES.md`.
- Interface em português; código (nomes de variáveis, tabelas, rotas) em inglês.

## Comandos
- Backend (`server/`): `npm run dev`, `npm run typecheck`, `npm test`, `npm run db:generate`, `npm run db:migrate`.
- Frontend (`client/`): `npm run dev`, `npm run build`.
