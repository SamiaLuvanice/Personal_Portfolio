# Verificação — 0010

Ambiente: Windows 11 local, Node 22, 11/12/2026, branch `feat/pre-renderizar-conteudo`.

## Portões

`node .agents/scripts/gates.mjs --skip-install` (após as correções da revisão): lint, typecheck,
test (Vitest, 66 testes), build e E2E (Playwright, 99 aprovados, 7 pulados) verdes.
Estabilidade: `npx playwright test --repeat-each=3` antes da revisão: 291 aprovados, 0 falhas.

## Red → Green

- E2E "sem JavaScript, o HTML já traz títulos..." falhou antes da implementação (H1 não encontrado
  sem JS) e passou depois.
- E2E de hidratação e do caminho inexistente passaram já antes (sem pré-renderização não havia o que
  divergir nem o que vazar); valem como regressão.
- Testes unitários de `src/prerender.ts` e o E2E de `/index.html` e `/%` foram escritos junto com o
  código, sem a etapa vermelha registrada.

## Critérios

| Critério | Situação | Evidência |
| --- | --- | --- |
| H1, H2 e projetos sem JS | ✔ local | E2E spec 0010 (desktop e mobile) |
| ≥ 95% das palavras sem JS | ✔ local | mesmo E2E |
| `href` e `alt` sem JS | ✔ local | mesmo E2E |
| Sem divergência de hidratação | ✔ | E2E local; QA em produção (desktop e Pixel 7, `/` e `/index.html`): 0 erros/avisos. Servidor de dev: 0 mensagens (lá não há HTML pré-renderizado, então não hidrata) |
| Build falha sem conteúdo | ✔ | `src/prerender.test.ts` (5 testes); timeout de 30 s no render |
| Interações atuais | ✔ local | E2E existentes verdes |
| Lighthouse (5 rodadas × main) | ✔ no limite do LCP | Ver "Lighthouse" abaixo |
| Caminho inexistente | ✔ | Produção: `/nao-existe` → 200, `#root` vazio, tela "404" com JS (igual ao antes: 200 + tela 404 no cliente) |
| Docker | ✔ | Imagem local (nginx): `/` e `/index.html` → 200 com 1 H1 e 4 H2; `/nao-existe` → 200 com `#root` vazio; `index.html` servido idêntico ao de `npm run build` (`cmp`) |

## Produção (`9d5fc5e`, 11/12/2026)

- `curl`: `/` → 200, 1 H1 e 4 H2 no HTML; `/nao-existe` → 200, `#root` vazio.
- QA (`qa`, Playwright, Googlebot, JS desligado): H1 "Sâmia Luvanice", H2 das 4 seções, os 4
  projetos, `href` nos 4 links de projeto, `alt` nas 6 imagens de conteúdo (2 cópias decorativas do
  retrato com `alt=""`). Palavras: 309 sem JS e 309 com JS (100%).
- Interações após hidratação (desktop): navbar, copiar e-mail, acordeão da Expertise, título do
  Contato, links e filtro dos projetos funcionam, sem erro de console.

## Lighthouse

Mobile, 5 rodadas intercaladas, `vite preview` local: `main` antes do merge (`9d5fc5e^1`) × `main`
depois (`9d5fc5e`).

| Build | Performance | TBT (ms) | LCP (ms) | CLS |
| --- | --- | --- | --- | --- |
| Antes | 94, 97, 95, 95, 97 (med. 95) | 7, 11, 3, 0, 6 (med. **6**) | 2737, 2276, 2728, 2721, 2282 (med. **2721**) | 0 |
| Depois | 94 ×5 (med. 94) | 27, 28, 49, 63, 43 (med. **43**) | 2808–2822 (med. **2815**) | 0 |

TBT +37 ms (limite +50) e LCP +94 ms (limite +100): passa, com o LCP no limite. A hidratação das
quatro seções é o custo esperado (plano, "Risco de TBT").

## Mudanças de teste

- E2E de âncora da 0009: removida a premissa "Contato ausente logo após o carregamento", falsa por
  definição nesta spec; o escalonamento sem pré-renderização segue coberto em `Index.test.tsx`.
- E2E da Expertise com movimento reduzido: espera `data-ready` (clique antes da hidratação se perdia).

## Limites conhecidos

- Botões (copiar e-mail, acordeão da Expertise) não respondem antes da hidratação da seção; links
  funcionam. Custo aceito da pré-renderização.
- Revisão (`code-reviewer`): corrigidos `/index.html` divergindo, plugin de preview com URL
  malformada e diretórios, e render sem timeout. Não aplicado: cortar o `whenIdle` ocioso quando
  `hydrated` (custo desprezível).
- `docs-impact`: `README.md` e `docs/architecture.md` sincronizados pelo `doc-sync-onboarding`;
  reexecutado após as correções, sem documento novo.
