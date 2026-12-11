import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { EXPERIENCE, EXPERTISE, SOCIAL_LINKS } from "@/content/portfolio";

// Issue #33: o JSON-LD vive no index.html estático para ser lido sem JavaScript.
const html = readFileSync(resolve(__dirname, "../../index.html"), "utf8");

function readGraph(): Array<Record<string, unknown>> {
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!match) throw new Error("index.html sem script application/ld+json");
  const data = JSON.parse(match[1]) as { "@context": string; "@graph": Array<Record<string, unknown>> };
  expect(data["@context"]).toBe("https://schema.org");
  return data["@graph"];
}

describe("dados estruturados do index.html", () => {
  it("descreve a Person com os campos pedidos", () => {
    const person = readGraph().find((node) => node["@type"] === "Person");
    expect(person).toBeDefined();
    for (const key of ["name", "jobTitle", "url", "image", "knowsAbout", "worksFor"]) {
      expect(person).toHaveProperty(key);
    }
    expect(person?.name).toBe("Sâmia Luvanice");
  });

  it("segue o conteúdo real: cargo, empresa atual, tecnologias e retrato", () => {
    const person = readGraph().find((node) => node["@type"] === "Person") as {
      jobTitle: string;
      worksFor: { name: string };
      knowsAbout: string[];
      image: string;
    };
    const current = EXPERIENCE.find((entry) => entry.current)!;
    expect(person.jobTitle).toBe(current.role);
    expect(person.worksFor.name).toBe(current.company);
    const technologies = EXPERTISE.flatMap((item) => item.technologies);
    for (const tech of person.knowsAbout.slice(0, -1)) expect(technologies).toContain(tech);
    const imagePath = new URL(person.image).pathname;
    expect(existsSync(resolve(__dirname, "../../public", `.${imagePath}`))).toBe(true);
  });

  it("usa em sameAs os mesmos links de SOCIAL_LINKS", () => {
    const person = readGraph().find((node) => node["@type"] === "Person");
    expect(person?.sameAs).toEqual([SOCIAL_LINKS.github, SOCIAL_LINKS.linkedin]);
  });

  it("descreve o WebSite ligado à Person", () => {
    const graph = readGraph();
    const person = graph.find((node) => node["@type"] === "Person");
    const site = graph.find((node) => node["@type"] === "WebSite");
    expect(site?.url).toBe("https://samialuvanicedev.vercel.app/");
    expect(site?.inLanguage).toBe("pt-BR");
    expect(site?.publisher).toEqual({ "@id": person?.["@id"] });
  });
});
