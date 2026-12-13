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
await writeFile(path.join(dist, "index.html"), injectApp(template, appHtml));

const errorPath = path.join(dist, "404.html");
const errorTemplate = await readFile(errorPath, "utf8");
await writeFile(errorPath, injectApp(errorTemplate, await render("/404.html")));
console.log("Pré-renderização concluída para index.html e 404.html.");
