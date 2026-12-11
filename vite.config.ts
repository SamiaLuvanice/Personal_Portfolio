import { statSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "node:path";

/**
 * No `vite preview`, imita a reescrita da Vercel e do nginx (spec 0010): "/" recebe o index.html
 * pré-renderizado e qualquer caminho sem arquivo recebe o app-shell.html, com o #root vazio.
 */
const appShellFallback = (): Plugin => ({
  name: "app-shell-fallback",
  configurePreviewServer(server) {
    const dist = path.resolve(__dirname, "dist");
    server.middlewares.use((req, _res, next) => {
      const pathname = (req.url ?? "/").split("?")[0];
      let isFile = false;
      try {
        const file = path.join(dist, decodeURIComponent(pathname));
        isFile = file.startsWith(dist) && statSync(file, { throwIfNoEntry: false })?.isFile() === true;
      } catch {
        isFile = false; // caminho malformado (ex.: "/%"): vai para o app-shell, como na Vercel
      }
      if (req.method === "GET" && pathname !== "/" && !isFile) req.url = "/app-shell.html";
      next();
    });
  },
});

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), appShellFallback()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
