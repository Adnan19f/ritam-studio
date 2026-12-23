import { defineConfig, loadEnv } from "vite";
import handler from "./server/handler.js";
const middleware = (server) => {
  server.middlewares.use((req, res, next) =>
    req.url?.startsWith("/api/") ? handler(req, res) : next(),
  );
};
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "ANTHROPIC_");
  for (const [key, value] of Object.entries(env))
    if (!process.env[key]) process.env[key] = value;
  return {
    base: "./",
    oxc: { jsx: { runtime: "automatic" } },
    plugins: [
      {
        name: "studio-local-api",
        configureServer: middleware,
        configurePreviewServer: middleware,
      },
    ],
    build: {
      assetsInlineLimit: 0,
      rollupOptions: {
        output: {
          assetFileNames(asset) {
            const name = asset.names?.[0] || "";
            if (/\.(?:webp|jpg)$/.test(name)) return "images/[name][extname]";
            if (name === "favicon.svg") return "favicon.svg";
            return "assets/[name]-[hash][extname]";
          },
        },
        input: [
          "index.html",
          "en.html",
          "privatnost.html",
          "privacy.html",
          "uslovi.html",
          "terms.html",
        ],
      },
    },
  };
});
