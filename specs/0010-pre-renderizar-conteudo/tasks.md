# Tarefas — 0010

- [x] **T1 — Testes vermelhos.** E2E com JavaScript desligado: H1, H2 das seções, nomes dos
  projetos, `href` e `alt`, contagem ≥ 95% da versão com JavaScript. E2E de console sem erro de
  hidratação. E2E de caminho inexistente: tela de 404 e status iguais aos de hoje. Registrar a falha
  esperada.
- [x] **T2 — Auditoria SSR.** Componentes e hooks que usam `window`/`document` na renderização passam
  a usá-los só em efeitos ou eventos; `App` recebe `pathname`; `Index` recebe `hydrated`. Testes
  unitários de `App`/`Index` atualizados.
- [x] **T3 — Entrada de servidor e script de pré-renderização** (`src/entry-server.tsx`,
  `scripts/prerender.mjs`, `package.json`, `.gitignore`). O build falha sem `<h1>`/`<h2>`: provar
  com um teste do script.
- [x] **T4 — Hidratação no cliente** (`main.tsx`): `hydrateRoot` com conteúdo, `createRoot` sem.
- [x] **T5 — Roteamento** (`vercel.json`, `nginx.conf`): caminhos desconhecidos vão para
  `app-shell.html`.
- [x] **T6 — Portões** (`node .agents/scripts/gates.mjs`) com T1 verde e os E2E antigos verdes.
- [ ] **T7 (só falta o Docker) — Preview e medidas.** Preview da Vercel: `curl` sem JavaScript em `/` e numa rota
  inexistente; console no dev e no preview; Lighthouse mobile com 5 rodadas intercaladas contra a
  `main`; Docker local servindo o mesmo HTML.
- [x] **T8 — Revisão** (`code-reviewer`, feita e tratada) e **QA** (`qa`, em produção) contra os critérios da spec.
- [x] **T9 — Documentação** (`docs-impact.mjs` → `doc-sync-onboarding`) e `verification.md`.
