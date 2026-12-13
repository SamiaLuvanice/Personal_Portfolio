import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "node:path";

/** No preview, arquivos existentes têm precedência sobre o documento de erro. */
const staticPreview = (): Plugin => ({
  name: "static-preview",
  configurePreviewServer(server) {
    const errorPage = readFileSync(path.resolve(server.config.build.outDir, "404.html"));
    server.middlewares.use((req, _res, next) => {
      if (req.url?.split("?")[0] === "/") req.url = "/index.html";
      next();
    });
    return () => {
      server.middlewares.use((_req, res) => {
        res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
        res.end(errorPage);
      });
    };
  },
});

export default defineConfig(({ isPreview, isSsrBuild }) => ({
  appType: isPreview ? "custom" : "spa",
  build: isSsrBuild ? {} : { rollupOptions: { input: ["index.html", "404.html"] } },
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), staticPreview()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
