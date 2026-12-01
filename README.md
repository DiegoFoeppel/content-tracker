# StudyHub

Dashboard pessoal para organizar cursos, livros, vídeos, tutoriais e qualquer outro conteúdo de estudo: status, progresso e anotações em um só lugar.

## O que dá para fazer
- Criar conta, entrar e sair (sessão em cookie `HttpOnly`)
- Cadastrar conteúdos com progresso na unidade que fizer sentido (`5 / 100 aulas`, `10 / 200 páginas`)
- Filtrar por tipo, status, categoria e título, com os filtros salvos na URL
- Anotar em Markdown dentro de cada item
- Criar seus próprios tipos de conteúdo (Podcast, Artigo, o que quiser)
- Alternar entre tema claro, escuro ou o do sistema

## Estrutura
```
client/   Frontend (React + Vite + shadcn/ui)
server/   Backend (Express + Drizzle + PostgreSQL)
.ai/      SPEC e lista de tarefas
docs/     Decisões de projeto
```

## Como rodar
Requer Node 22 ou superior e PostgreSQL.

**1. Backend** (primeiro terminal, dentro de `server/`). Na primeira vez, siga o [server/README.md](server/README.md) para criar o `.env` e o banco. Depois:

```powershell
npm run dev
```

**2. Frontend** (segundo terminal, dentro de `client/`). Na primeira vez rode `npm install`. Depois:

```powershell
npm run dev
```

Abra `http://localhost:5173` e crie sua conta.

## Documentação
- [SPEC](.ai/SPEC.md): o que o app faz (e o que não faz)
- [Tarefas](.ai/TASKS.md): o que está pronto e o que pode vir depois
- [Decisões](docs/DECISOES.md): o que mudou do plano inicial
- [CLAUDE.md](CLAUDE.md): regras de código
