# Plano — 0010 Conteúdo da página pré-renderizado no HTML

## Situação atual (observado)

- `index.html` sai do build com `<div id="root"></div>` vazio; `main.tsx` usa `createRoot`.
- `App.tsx` escolhe `Index` ou `NotFound` por `window.location.pathname` durante a renderização.
- `Index.tsx` decide quantas seções montar no `useState` inicial com `window`/`performance`
  (`needsFullPage`) e monta as seções abaixo da dobra uma por vez, em `lazy` + `Suspense` (0009).
- A Vercel (`vercel.json`) e o nginx (`try_files ... /index.html`) entregam o mesmo `index.html`
  para qualquer caminho. Hoje um caminho inexistente responde 200 com a tela "404" montada no cliente.

## Contrato do build

| Saída | Conteúdo |
| --- | --- |
| `dist/index.html` | Página inicial com o HTML de todas as seções dentro de `#root` |
| `dist/app-shell.html` | O HTML atual, com `#root` vazio; atende a qualquer caminho que não seja `/` |
| Falha | Se o HTML gerado não tiver o `<h1>` e os `<h2>` esperados, `npm run build` sai com erro |

## Arquivos e camadas

| Arquivo | Mudança |
| --- | --- |
| `src/entry-server.tsx` (novo) | Renderiza `<App pathname="/" />` para string, esperando os `lazy` resolverem (`renderToPipeableStream` com `onAllReady`) |
| `scripts/prerender.mjs` (novo) | Depois do build do cliente: copia o HTML vazio para `app-shell.html`, injeta o HTML renderizado em `index.html` e confere `<h1>`/`<h2>`; erro encerra o build |
| `package.json` | `build`: `vite build && vite build --ssr src/entry-server.tsx --outDir dist-ssr && node scripts/prerender.mjs`. Sem dependências novas |
| `src/main.tsx` | `hydrateRoot` se `#root` tiver conteúdo; `createRoot` caso contrário (dev e app-shell) |
| `src/App.tsx` | Recebe `pathname` por prop (o cliente passa `window.location.pathname`), sem ler `window` na renderização |
| `src/pages/Index.tsx` | O estado inicial vem de prop `hydrated` (todas as seções) ou de `needsFullPage()` no cliente; nada de `window` na renderização no servidor |
| `vercel.json` | Reescrita de `/(.*)` passa a apontar para `/app-shell.html`. A raiz continua servida pelo `index.html` do sistema de arquivos |
| `nginx.conf` | `try_files $uri $uri/ /app-shell.html` |
| `.gitignore` | `dist-ssr/` |
| `e2e/portfolio.spec.ts` | Casos com JavaScript desligado (H1, H2, projetos, `href`, `alt`, contagem ≥ 95%), sem erro de hidratação no console, 404 igual ao de hoje |
| Componentes com `window`/`document` | Auditar: só podem usar APIs do navegador em efeitos ou eventos |

## Decisões

- **Pré-renderizar no build com o próprio Vite (modo SSR) e `react-dom/server`.** Não exige
  dependências novas, e o resultado continua sendo um site estático. Alternativas descartadas:
  `vite-react-ssg`/`vite-plugin-ssr` (dependência e convenções novas para uma página só); navegador
  headless no build (pesado, frágil na Vercel); migrar para Next.js ou Astro (caro de reverter).
- **`renderToPipeableStream` com `onAllReady`, não `renderToString`.** O `renderToString` do React 18
  devolve o fallback dos `Suspense` com `lazy`, e as seções sairiam vazias.
- **Na hidratação, todas as seções começam montadas.** O servidor entrega todas. Se o cliente
  começasse com uma só, haveria divergência. O React 18 hidrata cada `Suspense` desidratado quando o
  chunk chega e em prioridade baixa, em fatias. Isso preserva a ideia de escalonamento da 0009 sem
  o estado `mountedCount`. **Risco de TBT:** medir na tarefa T7. Se o limite estourar, volte para a
  dona do produto (spec, Perguntas em aberto).
- **HTML vazio separado para caminhos desconhecidos (`app-shell.html`).** Sem isso, toda URL
  inexistente receberia o portfólio pré-renderizado, e o soft 404 pioraria. O status 200 e a tela de
  "404" ficam como estão hoje; a correção do status fica na issue do soft 404.
  **Caro de reverter:** mexe no roteamento da Vercel e do nginx, então precisa ser conferido no preview.
- **Os efeitos visuais (aurora, animações) continuam só no cliente.** Eles já rodam em efeitos.

## Riscos

- Um componente que leia `window` durante a renderização quebra o build SSR; a auditoria (T2) e o
  próprio build pegam isso.
- Um componente que renderize valores diferentes no servidor e no cliente (data, aleatório, `matchMedia`)
  causa divergência; o E2E de console pega isso.
- O realinhamento de âncora (`followTarget`) continua igual. Com as seções já no HTML, o navegador
  acha o destino na hora, e o realinhamento vira só uma garantia.
- Lighthouse ruidoso: aceite por mediana de 5 rodadas intercaladas (spec).
