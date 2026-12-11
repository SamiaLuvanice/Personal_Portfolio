const EMPTY_ROOT = '<div id="root"></div>';

/** Seções que precisam ter um título (h2) no HTML pré-renderizado. */
export const REQUIRED_SECTIONS = ["projects", "expertise", "experience", "contact"] as const;

/** Coloca o HTML da aplicação dentro do `#root` vazio do template do build. */
export const injectApp = (template: string, appHtml: string) => {
  if (template.split(EMPTY_ROOT).length !== 2) {
    throw new Error(`O template precisa ter exatamente um ${EMPTY_ROOT}.`);
  }
  return template.replace(EMPTY_ROOT, () => `<div id="root">${appHtml}</div>`);
};

/**
 * Falha o build se a pré-renderização sair sem o conteúdo da página (spec 0010): um HTML vazio
 * não pode ser publicado sem aviso.
 */
export const assertPrerendered = (appHtml: string) => {
  const missing: string[] = [];
  if (!/<h1[\s>]/.test(appHtml)) missing.push("h1");
  for (const id of REQUIRED_SECTIONS) {
    const start = appHtml.indexOf(`id="${id}"`);
    const next = REQUIRED_SECTIONS.map((other) => appHtml.indexOf(`id="${other}"`))
      .filter((index) => index > start)
      .sort((a, b) => a - b)[0];
    const section = start < 0 ? "" : appHtml.slice(start, next ?? appHtml.length);
    if (!/<h2[\s>]/.test(section)) missing.push(`h2 em #${id}`);
  }
  if (missing.length) throw new Error(`Pré-renderização incompleta: falta ${missing.join(", ")}.`);
};
