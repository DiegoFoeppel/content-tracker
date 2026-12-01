# SPEC — StudyHub (Organizador Pessoal de Estudos)

## 1. Objetivo
Dashboard pessoal para centralizar todo tipo de conteúdo (cursos, livros, vídeos, tutoriais e o que mais o usuário cadastrar), acompanhar status/progresso e guardar anotações por item. Tudo é feito pelo frontend.

## 2. Anti-Escopo (NÃO implementar na v1)
- Sem recuperação de senha por e-mail, OAuth social ou verificação de e-mail.
- Sem upload de arquivos/PDFs ou imagens de capa (usar ícones por tipo + link original).
- Sem compartilhamento público, tags múltiplas M:N ou pastas aninhadas.

## 3. Modelo de Dados (3 tabelas)
- `users`: nome, e-mail único, hash da senha.
- `content_types`: tipos criados pelo usuário. Nome (único por usuário), ícone e unidade padrão (`aulas`, `páginas`, `horas`...).
- `study_items`: título, tipo, status, categoria, plataforma, link, descrição, anotações e progresso (`progress_current`, `progress_total`, `unit`).

Status é fixo: `backlog`, `in_progress`, `completed`, `paused`.

## 4. Tipos de Conteúdo
- No registro, o usuário ganha 4 tipos iniciais: Curso (aulas), Livro (páginas), Vídeo (minutos), Tutorial (horas).
- Ele pode criar, editar e excluir tipos. Tipo com itens vinculados não pode ser excluído.

## 5. Progresso
- Medido na unidade do conteúdo: `5 / 100 aulas`, `10 / 200 páginas`, `2 / 10 horas`. Aceita até 2 casas decimais.
- O percentual é calculado (`current / total`), nunca armazenado.
- `total` é opcional. Sem total, o percentual é 100% se concluído e 0% caso contrário.
- `current` não pode passar de `total`.
- Sincronização com o status:
  - Marcar como Concluído leva `current` até o `total`.
  - Chegar ao `total` marca como Concluído.
  - Avançar um item em "Quero ver" muda para "Em andamento".
  - Reduzir o progresso de um item concluído volta para "Em andamento".
  - Se a mesma edição troca o status manualmente, o status escolhido vence.

## 6. Autenticação
- `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`.
- JWT em **cookie `HttpOnly` + `SameSite=Lax`** (`Secure` em produção). Senha com `bcryptjs`.
- Middleware `requireAuth` protegendo `/items` e `/types`.

## 7. API
| Método | Rota | Descrição |
| --- | --- | --- |
| GET / POST | `/types` | Listar (com contagem de itens) / criar |
| PATCH / DELETE | `/types/:id` | Editar / excluir |
| GET / POST | `/items` | Listar com filtros `type`, `status`, `category`, `q` / criar |
| GET | `/items/stats` | KPIs do usuário (ignora filtros) |
| GET | `/items/categories` | Categorias já usadas |
| GET / PATCH / DELETE | `/items/:id` | Detalhe / atualizar / excluir |

O frontend acessa a API pelo prefixo `/api`, que o proxy do Vite remove.

## 8. Telas
1. **`/login` e `/register`**: formulário centralizado (`Card`, `Input`, `Button`) + validação Zod.
2. **`/` (Dashboard)**:
   - 4 KPIs: Total de itens, Em andamento, Concluídos, Taxa de conclusão.
   - Filtros sincronizados na URL (`?type=&status=&category=&q=`): tabs por tipo, select de status, select de categoria e busca por título.
   - Grid de cards: título, tipo, status, barra de progresso, categoria, botão para o link original e clique para abrir o detalhe.
   - Dialog "Novo Conteúdo".
3. **`/items/:id`**: editar dados, status e progresso; anotações em Markdown com preview; salvar e excluir (com confirmação).
4. **`/types`**: gerenciar tipos de conteúdo.

## 9. Tema
- Claro, escuro ou sistema (padrão), escolhido em um menu presente em todas as telas.
- A escolha fica salva no navegador e é aplicada antes do primeiro desenho da página.
