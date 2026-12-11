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
| Sem divergência de hidratação | ✔ preview local (build de produção) | E2E de console; também em `/index.html`. **Pendente:** servidor de dev e preview da Vercel |
| Build falha sem conteúdo | ✔ | `src/prerender.test.ts` (5 testes); timeout de 30 s no render |
| Interações atuais | ✔ local | E2E existentes verdes |
| Lighthouse (5 rodadas × main) | **Pendente** | precisa do preview da Vercel |
| Caminho inexistente | ✔ local | `vite preview` imita a reescrita; **pendente** conferir com `curl` no preview da Vercel |
| Docker | **Pendente** | Docker Desktop não estava rodando nesta máquina |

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
