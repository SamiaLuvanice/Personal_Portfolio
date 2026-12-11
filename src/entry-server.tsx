import { PassThrough } from "node:stream";
import { renderToPipeableStream } from "react-dom/server";
import App from "./App";

const RENDER_TIMEOUT_MS = 30_000;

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
    // Um `lazy` que nunca resolve não pode travar o build da Vercel: aborta e falha.
    const timer = setTimeout(() => {
      abort();
      reject(new Error(`Pré-renderização excedeu ${RENDER_TIMEOUT_MS} ms.`));
    }, RENDER_TIMEOUT_MS);
    const { pipe, abort } = renderToPipeableStream(<App pathname={pathname} hydrated />, {
      onAllReady: () => {
        clearTimeout(timer);
        pipe(sink);
      },
      onShellError: reject,
      onError: reject,
    });
  });

export { assertPrerendered, injectApp } from "./prerender";
