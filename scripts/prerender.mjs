// Pré-renderiza a página inicial depois do build do cliente (spec 0010).
// - dist/app-shell.html: o HTML com #root vazio, servido em qualquer caminho que não seja "/".
// - dist/index.html: o mesmo HTML com o conteúdo da página dentro do #root.
// Qualquer falha (render, template, conteúdo incompleto) encerra o build com erro.
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const { render, injectApp, assertPrerendered } = await import(
  pathToFileURL(path.join(root, "dist-ssr", "entry-server.js")).href
);

const template = await readFile(path.join(dist, "index.html"), "utf8");
const appHtml = await render("/");
assertPrerendered(appHtml);
await writeFile(path.join(dist, "app-shell.html"), template);
await writeFile(path.join(dist, "index.html"), injectApp(template, appHtml));
console.log(`Pré-renderização: index.html com ${appHtml.length} caracteres; app-shell.html gerado.`);
