# TASKS

## v1
- [x] Documentação base (SPEC, CLAUDE.md, decisões)
- [x] Backend: setup, schema Drizzle e migration inicial
- [x] Backend: autenticação
- [x] Backend: tipos de conteúdo
- [x] Backend: itens, filtros e regras de progresso
- [x] Frontend: setup e autenticação
- [x] Frontend: dashboard
- [x] Frontend: detalhe do item e tipos
- [x] Teste de ponta a ponta

## Ajustes
- [x] Tema claro, escuro e sistema

## Como foi testado
- Regras de progresso: testes automatizados (`npm test` em `server/`).
- API: roteiro avulso contra um PostgreSQL temporário (autenticação, validações, filtros, isolamento entre usuários). O roteiro não está no repositório.
- Interface: conferência manual no navegador (cadastro, login, criação, filtros, detalhe, anotações, exclusão, tipos e largura de celular).

## Ideias para depois (fora da v1)
- [ ] Testes de integração da API dentro do repositório
- [ ] Limite de tentativas no login (necessário antes de publicar na internet)
- [ ] Botão de "+1" no card para avançar o progresso sem abrir o item
- [ ] Ordenação e paginação da lista
- [ ] Dividir o bundle do frontend por rota (o Vite avisa que passou de 500 kB)
