import { PassThrough } from "node:stream";
import { renderToPipeableStream } from "react-dom/server";
import App from "./App";

/**
 * HTML da página inicial para o build (spec 0010). Espera os `lazy` das seções resolverem
 * (`onAllReady`): o `renderToString` entregaria só os fallbacks do Suspense.
 */
export const render = (pathname = "/") =>
  new Promise<string>((resolve, reject) => {
    let html = "";
    const sink = new PassThrough();
    sink.on("data", (chunk: Buffer) => (html += chunk.toString("utf8")));
    sink.on("end", () => resolve(html));
    const { pipe } = renderToPipeableStream(<App pathname={pathname} hydrated />, {
      onAllReady: () => pipe(sink),
      onShellError: reject,
      onError: reject,
    });
  });

export { assertPrerendered, injectApp } from "./prerender";
