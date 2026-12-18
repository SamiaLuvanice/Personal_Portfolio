# Verificação — 0012 Títulos únicos no DOM

Branch: `fix/issue-37-titulos-unicos-no-dom`  
Ambiente: local (`C:\Users\luvan\Learning\Personal_Portfolio`), 18/12/2026  
Tipo de evidência: Vitest + Testing Library (simulação de DOM), HTML pré-renderizado em `dist/`, Playwright (preview via `vite preview` do build), Lighthouse CI sobre `dist/` (servidor estático do lhci). Preview Vercel do PR **não** foi usado.

## Resumo por critério

| # | Critério | Situação |
| --- | --- | --- |
| 1 | H3 de projeto: `textContent.trim()` = título completo uma vez | **passou** |
| 2 | H2 Contato: `textContent.trim()` = “Vamos construir algo relevante?” uma vez | **passou** |
| 3 | Checklist visual (entrada, hover/foco, reduced motion, cores forçadas) | **passou** (via E2E; sem inspeção humana no preview Vercel) |
| 4 | Nome acessível único (H2 Contato + H3 projetos; axe / `toHaveAccessibleName`) | **passou** |
| 5 | Lighthouse Acessibilidade 100 no preview | **passou** (lhci em `dist/`; score 1.0 em `index.html`) |
| 6 | Vitest: `textContent.trim()` + nome acessível estáveis | **passou** |
| 7 | Portões de qualidade verdes | **passou** (`node .agents/scripts/gates.mjs --skip-install`, 18/12/2026) |

## Critério 1 — H3 de projeto com `textContent` único

**Situação: passou**

- Comando: `npm test` (dentro de `node .agents/scripts/gates.mjs`)  
  Resultado: **71 passed** (14 arquivos). Inclui `Projects.test.tsx`:
  - `heading.textContent?.trim()` = `StudyNice — Hábitos de estudo`
  - loop em `PROJECTS`: cada H3 `textContent.trim()` = `project.title`
  - `rolling!.textContent` = `""` (letras só via CSS/`data-letter`)
- HTML estático (pós-`npm run build`): parse de `dist/index.html` — H3 de projetos:
  - `BestPrice IA — Monitor de preços com IA`
  - `StudyNice — Hábitos de estudo`
  - `Sound House — Aulas de música`
  - `Lopes Tech — Software sob medida`  
  Sem letras duplicadas nem cópias extras no texto do elemento.

## Critério 2 — H2 Contato com `textContent` único

**Situação: passou**

- Vitest `ContactTitle.test.tsx`: `title().textContent?.trim()` = `Vamos construir algo relevante?`; um único heading; outline/glow `aria-hidden` fora do `h2`.
- `dist/index.html`: `id="contact-title"` → texto único `Vamos construir algo relevante?`.

## Critério 3 — Checklist visual sem redesign

**Situação: passou** (evidência automatizada no preview local do build; não houve checklist visual humano nem preview Vercel)

Comandos e resultados observados:

```text
npx playwright test e2e/portfolio.spec.ts -g "título interativo do Contato|com movimento, o hover e o foco do card|home não tem violações" --project=desktop
→ 8 passed, 1 skipped
```

Cobertura mapeada ao checklist:

| Item | Evidência |
| --- | --- |
| Entrada do Contato | E2E 0008: contorno desenha até `inset(0px 0% 0px 0px)`, não se repete |
| Hover/foco Contato (ponteiro fino) | E2E: brilho segue ponteiro e apaga ao sair |
| Hover/foco cards | E2E desktop: zoom, seta e roll do nome |
| Movimento reduzido | E2E: outline/glow `display: none`, nada se move |
| Cores forçadas | E2E: outline/glow ocultos; cor do título = `CanvasText` |

Limite: equivalência visual “como hoje” via asserts de comportamento/CSS, não pixel-perfect nem olho humano.

## Critério 4 — Nome acessível único + axe

**Situação: passou**

- Vitest: `toHaveAccessibleName` no H2 Contato e em cada H3 (`project.title`).
- Playwright desktop: Contato `toHaveAccessibleName("Vamos construir algo relevante?")`; `seriousViolations` vazio com efeito visível; home sem violações axe sérias/críticas.
- Reexecução isolada do bloco Contato 0008: passou (ver critério 3).

## Critério 5 — Lighthouse Acessibilidade 100

**Situação: passou**

```text
npm run build
npm run lighthouse   # lhci autorun, staticDistDir ./dist
```

- `localhost-index_html-2026_12_18_12_25_48.report.json`: **categories.accessibility.score = 1** (100).
- Assertions do `lighthouserc.json` passaram (mínimo configurado é 0.9; valor observado é 1.0).
- Escopo: build local servido pelo lhci (equivalente a preview do artefato), não URL Vercel do PR.

## Critério 6 — Vitest estável

**Situação: passou**

- Duas execuções de `vitest run` nos gates: **71/71** em ambas.
- Asserções de `textContent.trim()` e nome acessível em `ContactTitle.test.tsx` e `Projects.test.tsx` verdes de forma estável.
- Red→Green (orquestrador): falhas iniciais por `textContent` triplicado / letras duplicadas; após correção, verdes.

## Critério 7 — Portões verdes

**Situação: passou**

```text
node .agents/scripts/gates.mjs --skip-install
→ lint ✔ typecheck ✔ test 71 ✔ build ✔ e2e 99 passed / 7 skipped
```

Mitigações aplicadas após revisão: tolerância de float no `outlineClip` (`outlineFullyDrawn`), hit-test em `.contact-title-root`, espaço do roll via `data-letter` NBSP. Flakes anteriores de Expertise/timing ficaram registrados nas corridas intermediárias; a corrida final dos gates saiu verde.

## Fora de escopo / limites

- Preview autenticado da Vercel não consultado.
- Inspeção humana do gesto visual não feita; só E2E.
- Flakes de Expertise / outline do Contato são pendência de estabilidade do suite, não regressão comprovada de títulos duplicados.
