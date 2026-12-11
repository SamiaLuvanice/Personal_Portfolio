import { describe, expect, it } from "vitest";
import { assertPrerendered, injectApp } from "./prerender";

const complete =
  '<h1>Sâmia</h1><div id="projects"><h2>Projetos</h2></div><div id="expertise"><h2>E</h2></div>' +
  '<div id="experience"><h2>X</h2></div><div id="contact"><h2>C</h2></div>';

describe("pré-renderização do build", () => {
  it("coloca o HTML dentro do #root vazio", () => {
    expect(injectApp('<body><div id="root"></div></body>', "<p>$&oi</p>")).toBe(
      '<body><div id="root"><p>$&oi</p></div></body>',
    );
  });

  it("recusa template sem #root vazio", () => {
    expect(() => injectApp("<body></body>", "<p></p>")).toThrow(/#root|root/);
  });

  it("aceita a página com h1 e um h2 em cada seção", () => {
    expect(() => assertPrerendered(complete)).not.toThrow();
  });

  it("falha sem conteúdo, apontando o que falta", () => {
    expect(() => assertPrerendered("")).toThrow(/h1.*h2 em #projects/);
  });

  it("falha quando uma seção saiu só com o fallback", () => {
    const withoutContact = complete.replace("<h2>C</h2>", '<div class="min-h-[30rem]"></div>');
    expect(() => assertPrerendered(withoutContact)).toThrow(/h2 em #contact/);
  });
});
