---
numero: 0010
titulo: Conteúdo da página pré-renderizado no HTML
tipo: melhoria
prioridade: P1
status: implementada
toca: [interface, conteudo]
depende_de: ["0009"]
issue: 32
---

# 0010 — Conteúdo da página pré-renderizado no HTML

## Problema

O HTML que a produção entrega vem com o contêiner da aplicação vazio. Sem JavaScript, a página
tem 0 palavras e nenhum título. Com JavaScript, tem 309 palavras e 14 títulos. Esses números vêm
da vistoria de SEO de 25/11/2026, feita com Playwright e o user-agent do Googlebot.

O Google executa JavaScript, mas o Bing tem limitações. Robôs de busca por IA, como GPTBot,
ClaudeBot e PerplexityBot, não executam. Para eles, o portfólio está vazio. Isso reduz a chance de
recrutadores e da comunidade acharem a página por buscadores e assistentes de IA.

## Comportamento esperado

O HTML entregue já traz o conteúdo de todas as seções da página inicial: o título principal, os
títulos das seções, os nomes dos projetos e os textos. Quem lê sem JavaScript vê esse conteúdo.
Quando o JavaScript carrega, a página assume as interações sem redesenhar nem piscar o conteúdo.
A aparência e o comportamento continuam iguais aos de hoje.

## Critérios de aceite

- [ ] Dado o build de produção, quando o HTML da página inicial é lido sem executar JavaScript,
  então ele contém o título principal (H1), os títulos (H2) de todas as seções e o nome de cada
  projeto exibido.
- [ ] Dado o mesmo HTML, quando as palavras visíveis são contadas sem JavaScript e com
  JavaScript, então a contagem sem JavaScript é pelo menos 95% da contagem com JavaScript. A
  contagem segue o método da vistoria: Playwright, user-agent do Googlebot, com JavaScript ligado
  e desligado. Podem ficar de fora só os estados que nascem de interação, como o "copiado" e o
  estado alternado do título do Contato.
- [ ] Dado o HTML pré-renderizado, quando é lido sem JavaScript, então os links dos projetos têm
  `href` e as imagens de conteúdo têm texto alternativo.
- [ ] Dado JavaScript ligado, quando a página carrega no servidor de desenvolvimento e no preview
  de produção, então o console não mostra aviso nem erro de divergência entre o HTML recebido e a
  renderização no navegador.
- [ ] Dado que a pré-renderização falhe ou gere a página sem o título principal, quando o build ou
  os portões rodam, então falham. Um HTML vazio não pode ser publicado sem aviso.
- [ ] Dado o JavaScript carregado, quando a pessoa usa as interações atuais (navbar, copiar e-mail,
  título interativo do Contato, links dos projetos), então elas funcionam como antes.
- [ ] Dado o Lighthouse mobile com 5 rodadas no preview do PR e 5 na produção da `main`,
  intercaladas, quando as medianas são comparadas, então LCP piora no máximo 100 ms, TBT no
  máximo 50 ms e CLS continua ≤ 0,1. A base de comparação é só a `main`; os números da 0009 servem
  apenas de contexto.
- [ ] Dados os testes E2E existentes, quando rodam, então continuam verdes.
- [ ] Dado um endereço que não existe, quando acessado, então a resposta não passa a trazer o
  conteúdo completo do portfólio pré-renderizado. O status HTTP e a tela de "não encontrado" ficam
  como estão hoje (registrar ambos na verificação, antes e depois).
- [ ] Dada a imagem Docker local, quando servida, então entrega o mesmo HTML pré-renderizado da
  Vercel.

## Fora de escopo

- Criar rotas ou páginas novas.
- Corrigir o soft 404. Fica na issue própria, que mexe nos mesmos arquivos e deve ser coordenada
  com esta.
- Mudar o visual, os textos ou os metadados de SEO além do que a pré-renderização exige.
- Adotar servidor ou renderização em tempo de requisição. O site continua estático.

## Perguntas em aberto

- **Suposição:** "todas as seções" quer dizer o conteúdo inicial completo, incluindo as seções
  carregadas de forma escalonada hoje (spec 0009). O plano precisa mostrar que isso não desfaz o
  ganho de TBT da 0009. Em conflito, vale o limite de TBT dos critérios; se não der para cumprir
  os dois, a decisão volta para a dona do produto.
- **Suposição:** efeitos puramente visuais que dependem do navegador, como a aurora do hero e as
  animações, podem aparecer só após o JavaScript, desde que não causem CLS.
- Os números de referência para LCP, CLS e TBT são os do `verification.md` da 0009.
