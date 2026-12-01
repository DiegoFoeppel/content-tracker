# Decisões

O que mudou em relação ao pacote inicial e por quê.

## 1. Tipos de conteúdo viraram tabela
**Antes:** enum fixo com `course`, `book`, `video`, `tutorial`.
**Agora:** tabela `content_types`, gerenciada pelo usuário.
**Por quê:** o objetivo é agrupar qualquer tipo de conteúdo sem precisar de migration a cada tipo novo.

A chave estrangeira de `study_items` é composta (`type_id`, `user_id`), então o próprio banco impede um item de apontar para o tipo de outro usuário.

## 2. Progresso em unidades
**Antes:** `progress` de 0 a 100.
**Agora:** `progress_current`, `progress_total` e `unit` (ex.: `5 / 100 aulas`).
**Por quê:** é como o conteúdo mostra o avanço. O percentual é derivado, então não há dois valores para manter em sincronia.

A unidade fica no item (o tipo só sugere o padrão): um curso pode ser medido em horas.

## 3. Status sincronizado com o progresso
Evita um item "Concluído" com 20%. As regras estão no SPEC, seção 5.

## 4. Anotações em Markdown
Textarea com aba de preview. HTML cru dentro do Markdown não é renderizado.

## 5. Ajustes menores
- Rotas novas: `/types`, `/items/stats` e `/items/categories` (os KPIs e o select de categoria precisam de dados sem filtro).
- Link original aceita só `http` e `https`, para um link `javascript:` não virar script executável.
- O Vite faz proxy de `/api` para o backend: mesma origem no navegador, sem CORS.

## 6. Tema escuro sem biblioteca extra
Um `ThemeProvider` pequeno, no formato que o shadcn sugere para Vite, substituiu o `next-themes` (que tinha entrado junto com o componente de toast). Um script no `index.html` aplica o tema antes do primeiro desenho.
