# Plano — 0012 Títulos únicos no DOM para indexação

## Contrato da interface

Não há API. O contrato observável é o DOM dos títulos:

| Elemento | `textContent.trim()` | Nome acessível | Visual |
| --- | --- | --- | --- |
| `h3` de cada card de projeto | exatamente `project.title` (ex.: `StudyNice — Hábitos de estudo`) | o mesmo título, uma vez | nome animado no hover/foco; tagline abaixo continua fora do `h3` |
| `h2#contact-title` | exatamente `Vamos construir algo relevante?` | o mesmo texto, uma vez | entrada + brilho no ponteiro como na 0008 |

Cópias decorativas **não** podem contribuir nós de texto ao elemento de título. Pseudo-elementos CSS (`content`) entram na pintura, não em `textContent`.

## Arquivos e camadas

| Arquivo | Mudança |
| --- | --- |
| `src/components/ContactTitle.tsx` | Uma única cópia textual no `h2`; camadas outline/glow sem nós de texto (ex.: `data-text` + `::before`). |
| `src/components/ContactTitle.test.tsx` | Asserção de `textContent.trim()` único; manter `toHaveAccessibleName`; ajustar asserts das camadas decorativas. |
| `src/components/ProjectCard.tsx` | `RollingText` sem segunda letra em nó de texto; H3 com `textContent` = título completo uma vez (sr-only ou equivalente + visual sem texto extra). |
| `src/components/Projects.test.tsx` | Asserção de `textContent.trim()` por H3; manter acessível/nome e contagem de letras do efeito. |
| `src/index.css` | Ajustar regras de `.contact-title-*` e `.roll-letter-track` para gerar a cópia visual via `content`/`attr`, preservando animação. |

Sem mudança de conteúdo editorial, e2e obrigatório só se algum teste E2E quebrar; preferência: Vitest + Testing Library.

## Decisões

- **Cópias decorativas via CSS `content` + `attr(data-*)`, não nós de texto.**  
  - `textContent` ignora pseudo-elementos; indexadores e Ctrl+F veem o título uma vez.  
  - Descartado: manter spans com o mesmo texto + só `aria-hidden` (é o bug atual para SEO).  
  - Descartado: `sr-only` + visual sem título no H3 se o visual ainda injetar letras no `textContent`.

- **Contato: outline/glow como irmãos do `h2` no mesmo root tipográfico.**  
  - O `h2` fica com uma só cópia textual; as camadas decorativas repetem o texto fora do elemento de título (não entram no `textContent` do H2).  
  - `data-drawn` / `data-glow` / `--gx`/`--gy` ficam no root (hooks), para o brilho herdar as variáveis.  
  - Descartado: `::before`/`attr(data-text)` dentro do `h2` — quebra a medição por `Range` do E2E da 0008 e o recorte do brilho.  
  - Descartado: SVG separado (sincronizar quebra de linha).

- **Cards: cada letra do roll usa um único atributo (`data-letter`); `::before` e `::after` (ou track + `::after`) empilham as duas faces do roll.**  
  - Espaços entre palavras sem nó `" "` no H3 (gap/margin ou letra espaço só via `attr`).  
  - O `sr-only` com `project.title` permanece a fonte do `textContent` e do nome acessível; o roll continua `aria-hidden` e **sem** nós de texto.

- **Comparação de aceite:** sempre `textContent.trim()` (sem colapsar espaços internos além do trim das pontas).

## Riscos

- **Quebra visual do roll ou do contorno** se `::before`/`::after` não herdarem fonte/line-height. Mitigação: checklist visual no preview + testes que ainda contam `.roll-letter`.
- **Nome acessível** se pseudo-conteúdo vazar em navegador antigo. Mitigação: `aria-hidden` nas camadas; testes `toHaveAccessibleName`; Lighthouse a11y.
- **Testes atuais** que leem `toHaveTextContent` nas camadas decorativas precisam ser reescritos para o novo contrato.
- **Caro de reverter:** baixo — mudança local a dois componentes + CSS.

## Ordem

1. Testes Red (`textContent.trim()` Contato e Projetos).  
2. Contato (componente + CSS).  
3. Cards / RollingText (componente + CSS).  
4. Gates, verification, revisão, QA, PR → `main` (`Closes #37`).
