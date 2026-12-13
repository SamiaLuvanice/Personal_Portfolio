---
numero: 0011
titulo: Status HTTP de página não encontrada
tipo: bug
prioridade: P2
status: implementada
toca: [interface]
depende_de: ["0010"]
issue: 34
---

# 0011 — Status HTTP de página não encontrada

## Problema e reprodução

Ao abrir um endereço inexistente no portfólio, a pessoa vê o erro após carregar JavaScript, mas o servidor informa sucesso aos buscadores. Para reproduzir, consultar o status de `/pagina-inexistente` e abrir o mesmo endereço no navegador.

## Comportamento esperado e critérios de aceite

- Um GET ou HEAD a um caminho desconhecido retorna 404. O documento mostra “Página não encontrada” e permite voltar à página inicial mesmo sem JavaScript.
- A raiz, a âncora de projetos, as instruções para robôs, o sitemap e o currículo continuam acessíveis com status 200.
- Um teste de ponta a ponta verifica o status recebido e a mensagem apresentada.

## Fora de escopo

Novas rotas de conteúdo e alterações visuais na página de erro.
