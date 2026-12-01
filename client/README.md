# Frontend

React + Vite + Tailwind + shadcn/ui, com TanStack Query e React Router.

## Como rodar
O backend precisa estar no ar (veja [server/README.md](../server/README.md)).

```powershell
npm install
```

```powershell
npm run dev
```

Abra `http://localhost:5173`. As chamadas para `/api` são repassadas para `http://localhost:3333` (mude com a variável `API_URL`).

## Telas
| Rota | O que faz |
| --- | --- |
| `/login`, `/register` | Acesso |
| `/` | KPIs, filtros, cards e criação de conteúdo |
| `/items/:id` | Dados, progresso e anotações do item |
| `/types` | Criar, editar e excluir tipos de conteúdo |

## Como o código está organizado
```
src/
  features/      uma pasta por assunto (auth, dashboard, items, item-detail, theme, types)
  components/    peças compartilhadas; ui/ são os componentes do shadcn
  lib/           cliente HTTP, React Query e validação
  router.tsx     rotas
```

## Tema
As cores são variáveis CSS em `src/index.css` (`:root` e `.dark`). O `ThemeProvider` (`src/features/theme`) liga a classe `dark` no `<html>`, e um script curto no `index.html` faz o mesmo antes do React carregar. Ao criar cores fixas (como as dos status), inclua a variante `dark:`.

## Onde fica o estado
- **Dados do servidor:** TanStack Query. As chaves começam com `["items"]`, `["types"]` ou `["auth"]`; uma mutação invalida a chave afetada.
- **Filtros do dashboard:** na URL (`?type=3&status=completed&q=node`), então dá para recarregar ou favoritar.
- **Formulários:** estado local; o servidor continua sendo a validação definitiva.
