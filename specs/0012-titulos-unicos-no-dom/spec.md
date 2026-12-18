---
numero: 0012
titulo: Títulos únicos no DOM para indexação
tipo: bug
prioridade: P2
status: implementada
toca: [interface]
depende_de: ["0008", "0010"]
issue: 37
---

# 0012 — Títulos únicos no DOM para indexação

## Problema

Recrutadores e buscadores (e robôs que leem o DOM após o JavaScript) encontram o texto dos títulos de projeto e do Contato repetido ou “embaralhado” no conteúdo da página. Nos cards, o nome do projeto aparece com letras duplicadas no texto do título; no Contato, a frase do convite aparece três vezes no mesmo título.

Quem usa leitor de tela já ouve o texto uma vez (cópias decorativas ficam ocultas para acessibilidade). Quem indexa pelo texto do elemento não tem a mesma proteção: o título indexável deixa de ser o título limpo. Isso afeta descoberta orgânica do portfólio, apesar do Lighthouse SEO em 100 na vistoria de 25/11/2026 em produção.

Issue: https://github.com/SamiaLuvanice/Personal_Portfolio/issues/37

## Comportamento esperado

Cada título de projeto e o título da seção Contato expõem, no texto do próprio elemento de título, só a frase correta — uma vez. Isso vale no DOM após a hidratação e no HTML estático pré-renderizado (spec 0010). Os efeitos visuais de entrada e de hover/foco continuam iguais aos de hoje. O nome acessível de cada título continua anunciado uma única vez. A acessibilidade automatizada da página permanece sem regressão (Lighthouse Acessibilidade 100 no preview).

## Como reproduzir

1. Abrir a página inicial em produção (`https://samialuvanicedev.vercel.app/`) com JavaScript ligado.
2. Inspecionar o `textContent` de cada título de nível 3 dos cards de projeto.
3. Observar letras duplicadas (ex.: nome do projeto com cada letra repetida em sequência).
4. Inspecionar o `textContent` do título de nível 2 da seção Contato.
5. Observar a frase “Vamos construir algo relevante?” repetida três vezes.

Evidência de origem: vistoria de SEO de 25/11/2026 (Lighthouse SEO 100; Playwright com JS ligado/desligado e user-agent do Googlebot).

## Critérios de aceite

- [ ] Dado a página inicial (DOM hidratado ou HTML estático da 0010), quando se lê o `textContent` de cada título de nível 3 de projeto e se aplica `trim()`, então o valor é exatamente o título completo desse projeto (`Nome — complemento`), uma única vez, sem letras duplicadas nem cópias extras.
- [ ] Dado a mesma página, quando se lê o `textContent` do título de nível 2 da seção Contato e se aplica `trim()`, então o valor é exatamente “Vamos construir algo relevante?”, uma única vez.
- [ ] Dado o preview da correção, quando se confere o checklist visual (entrada do Contato; hover/foco com ponteiro fino nos cards e no Contato; movimento reduzido; cores forçadas), então o gesto percebido permanece o de hoje, sem redesign.
- [ ] Dado o preview, quando se inspeciona a árvore de acessibilidade, então o H2 do Contato e cada H3 de projeto têm nome acessível igual ao título esperado, anunciado uma única vez (sem regressão nos testes de `toHaveAccessibleName` / axe).
- [ ] Dado o preview, quando se roda Lighthouse Acessibilidade, então a pontuação é 100 (sem regressão causada por esta correção).
- [ ] Dado testes de componente Vitest + Testing Library, quando os títulos renderizam, então as asserções de `textContent` (com `trim`) e de nome acessível passam de forma estável.
- [ ] Portões de qualidade do repositório verdes.

## Fora de escopo

- Redesign de tipografia, layout, cores ou novos efeitos nos títulos.
- Mudança do texto editorial dos títulos (“Vamos construir algo relevante?” e títulos dos projetos).
- Revisão ampla de SEO fora desses títulos (metadados, sitemap, prerender além do já coberto pela 0010).
- Alterar outros títulos ou a palavra decorativa de fundo da seção Contato.

## Perguntas em aberto

Suposições (escolha óbvia; revisar se a dona do produto discordar):

- **“Título do projeto” no H3:** o `textContent` (após `trim`) é o título completo do projeto (`project.title`), uma vez — não só o `name` animado, nem o complemento/tagline isolado.
- **Relação com a 0008:** a 0008 aceitou cópias decorativas no DOM desde que o leitor de tela lesse uma vez. Esta spec prioriza texto único também para indexadores, sem abrir mão do efeito visual nem da leitura única na árvore de acessibilidade.
- **Equivalência visual:** checklist mínimo acima; não é pixel-perfect frame a frame.
