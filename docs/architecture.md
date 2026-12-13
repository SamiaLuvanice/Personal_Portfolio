# Arquitetura

## Visão geral

```mermaid
flowchart LR
  V[Visitante] -->|HTTPS| E[Vercel]
  E -->|arquivos estáticos de dist/| S[SPA React 18 + Vite]
  S -->|mailto:| M[Cliente de e-mail do visitante]
```

- **SPA estática** (`src/`): uma página (`/`) com Hero (`#inicio`), Projetos (`#projects`),
  Expertise (`#expertise`), Experiência (`#experience`) e Contato (`#contact`), seguidos do rodapé
  (`Footer.tsx`, único `contentinfo`), além de `NotFound` para as demais rotas. Não há biblioteca
  de roteamento: `src/App.tsx` escolhe entre `Index` e `NotFound` pelo `pathname` recebido por prop
  (`src/main.tsx` passa `window.location.pathname`). O build pré-renderiza a página inicial em `dist/index.html`, que o React
  hidrata no navegador (spec 0010). Também gera `dist/404.html` com a mensagem de erro e o link para
  voltar ao início. Essa página funciona sem JavaScript (spec 0011).
  As seções da página ganham `data-ready` ao hidratar. Sem tema alternável: o esquema de cores é
  fixo por seção (`:root` claro e `.surface-dark` em `src/index.css`). Sem GSAP nem Framer Motion.
  O conteúdo fica em `src/content/portfolio.ts`; a lógica pura em `src/lib/filter-projects.ts` e
  `src/lib/active-section.ts`.
- **Navegação** — Links nativos de fragmento: barra superior fixa a partir de 1024 px e barra
  inferior de quatro colunas abaixo disso. A seção ativa recebe `aria-current`
  (`src/hooks/use-active-section.ts`). Os destinos de Projetos, Expertise, Experiência e Contato
  ficam em contêineres persistentes de `Index.tsx`, disponíveis enquanto o conteúdo dessas seções é
  carregado sob demanda. Os chunks dessas seções são baixados juntos na montagem, mas elas montam uma
  por vez, cada uma depois de um momento ocioso (`requestIdleCallback` com timeout de 300 ms, ou
  `setTimeout`), em transição (spec 0009). Com âncora no endereço, ou ao seguir uma âncora antes de
  todas montarem, montam todas de uma vez; também ao recarregar ou voltar no histórico, para o
  navegador restaurar a posição da rolagem. Nos casos de âncora, `Index.tsx` realinha a rolagem até o
  destino enquanto as seções montam, por até 2 s ou até a pessoa rolar, tocar, teclar ou clicar;
  fragmento malformado é ignorado.
- **Imagens e fontes** — Imagens dos projetos em WebP (`public/projects/`), preguiçosas. O retrato
  (`public/hero/portrait-2026.webp`) é a imagem do LCP e é o único recurso pré-carregado no
  `index.html`. A aurora do hero usa WebPs pequenos (`public/hero/aurora-*.webp`, gerados por
  `node scripts/generate-hero-aurora.mjs`), pedidos só 1,5 s depois do evento `load`.
  Sora e Space Grotesk vêm do próprio domínio (`@fontsource-variable/sora` e
  `@fontsource-variable/space-grotesk`, importados em `src/fonts.ts`); `src/main.tsx` carrega esse
  módulo por import dinâmico depois do evento `load`, e o texto troca da fonte do sistema com
  `font-display: swap`. Não há fontes do Google, `preconnect` nem `preload` de fontes. Até a troca,
  valem os fallbacks de `src/index.css`: `@font-face` com `local()` (Arial e compatíveis — Liberation
  Sans, Helvetica — e Roboto, faces regular e bold) e `size-adjust`, `ascent-override`,
  `descent-override` e `line-gap-override`. São três famílias: `Space Grotesk Fallback` (títulos),
  `Sora Fallback` (corpo) e `Space Grotesk Hero Fallback` (classe `font-hero`: nome do hero, ajustada
  pela linha mais longa, "LUVANICE"). Assim o texto ocupa praticamente o mesmo
  espaço e o nome não passa da borda no celular; com a fonte carregada, nada muda. Se as fontes ou o
  hero mudarem, os valores precisam ser medidos de novo, com o método de
  `specs/0005-fallback-fonte-hero/plan.md` (`measureText` no Chromium).
- **Sem backend:** o contato é um link `mailto:` com assunto e corpo prontos, montado por
  `src/lib/contact.ts`. O projeto não tem funções serverless nem variáveis de ambiente. A antiga
  API de contato (Resend) foi removida no PR #2 por não ser usada pela interface; a versão endurecida
  dela (validação, escape, honeypot) fica no histórico do Git caso um formulário volte.

## Entrega

### Produção: Vercel

| Item | Onde |
|---|---|
| Build | `npm run build` gera o cliente, compila `src/entry-server.tsx` em `dist-ssr/` e executa `scripts/prerender.mjs` para preencher `dist/index.html` e `dist/404.html`. O build falha se faltar o `h1` da página inicial ou o `h2` de alguma seção (`src/prerender.ts`). |
| Roteamento | A raiz serve `index.html` e os recursos públicos são servidos diretamente. Caminhos desconhecidos recebem HTTP 404 com o documento `404.html`. No `vite preview`, um plugin em `vite.config.ts` aplica esse comportamento ao build local. |
| Cabeçalhos | `nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`, `Permissions-Policy`, HSTS; cache imutável em `/assets/*`; 7 dias (`max-age=604800, stale-while-revalidate=86400`) em `/hero/*`, `/projects/*` e `/og-image-*.jpg` |
| Preview | um por PR (integração Git da Vercel) |
| Produção | merge em `main` → https://samialuvanicedev.vercel.app |
| Node | 22.x (`engines` e `.nvmrc`) |

Imagens de `public/` não têm hash no nome: imagem substituída ganha nome novo (e a referência é
atualizada), ou a versão antiga pode ser servida do cache por até 7 dias.

O GitHub Actions apenas valida (`.github/workflows/ci.yml`); não publica nada.

### Alternativa: Docker (local ou servidor próprio)

`docker compose up --build` gera o build e o serve com nginx na porta 8080 (`Dockerfile`,
`nginx.conf`), com `error_page 404 /404.html` para servir o documento de erro com o status original. O `nginx.conf` não replica os cabeçalhos de segurança nem de
cache do `vercel.json`.

## SEO técnico

Metadados em `index.html` (title, description, canonical, Open Graph, Twitter), `public/robots.txt` com
`Sitemap:` e `public/sitemap.xml` com a URL de produção.

Dados estruturados: um `script[type="application/ld+json"]` no `index.html` descreve `Person` e
`WebSite` (issue #33), legível sem JS. O `sameAs` repete os links de `SOCIAL_LINKS`
(`src/content/portfolio.ts`); `src/seo/structured-data.test.ts` falha se divergirem.

Prévia de link: `public/og-image-2026.jpg` (1200 × 630, JPEG) é gerada do hero do build por
`node scripts/generate-og-image.mjs` (rode depois de `npm run build`). A captura usa movimento
reduzido, então a aurora sai no estado estático. Como a imagem tem cache de 7 dias, cada nova
versão ganha nome novo (`OG_IMAGE` no script) e as referências são atualizadas. O `index.html` declara
`og:image` com largura, altura, tipo e texto alternativo, `twitter:card` `summary_large_image` e
`twitter:image` com texto alternativo.

## Qualidade

Ver `docs/harness.md`. Resumo: lint sem avisos, TypeScript estrito, Vitest, Playwright + axe nos
viewports desktop e mobile (incluindo larguras de 320 a 1440 px, cores forçadas e movimento
reduzido), e Lighthouse CI com orçamento (`lighthouserc.json`).
