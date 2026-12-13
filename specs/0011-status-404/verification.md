# Verificação da issue #34

- Reprodução com `npm run test:e2e -- --project=desktop -g "rota desconhecida"`: antes da correção, o Playwright esperava 404 e recebeu 200.
- No preview de produção, o Playwright verifica GET e HEAD de uma URL aninhada com query, a mensagem e o link de retorno com JavaScript desabilitado. Verifica ainda a âncora de projetos, o tipo de mídia dos arquivos públicos e o erro para um caminho malformado.
- Com o build e o nginx.conf montados em `nginx:1.27-alpine`, HEAD retornou 404 para `/pagina-inexistente` e `/assets/`. GET da primeira URL trouxe “Página não encontrada.” e o link para a raiz. HEAD retornou 200 para `/`, `/robots.txt`, `/sitemap.xml` e `/curriculo.pdf`, com os tipos de mídia esperados. O contêiner foi encerrado após a consulta.
- Revisão independente da spec e do diff concluída. A revisão verificou o tratamento de diretórios no nginx, as fontes da página de erro e a navegação entre documentos no teste da âncora.
- `node .agents/scripts/docs-impact.mjs` apontou o README e o guia de arquitetura, ambos atualizados. O mapa de impacto inclui o README para nginx e Vercel. As instruções de agentes e o guia do harness foram conferidos. Passaram os 19 testes do harness, a checagem das projeções e o diagnóstico.
- Limite da validação local: a resposta da infraestrutura da Vercel depende da publicação desta versão.
- Execução final de `node .agents/scripts/gates.mjs --skip-install`: lint, tipos e build aprovados. Vitest passou 70 testes. Playwright passou 99, com 7 ignorados pelas condições de plataforma.
- No PR #49, a primeira execução do Lighthouse aplicou o orçamento de indexação à página 404 com noindex e registrou 0,54 em SEO. A matriz mantém acessibilidade, boas práticas e desempenho para ambas as páginas e o orçamento de SEO para as páginas indexáveis. O preview publicado exigiu autenticação (302 nas sondagens anônimas).
