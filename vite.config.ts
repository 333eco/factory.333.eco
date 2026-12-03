import { defineConfig } from "vite";

// factory.333.eco: a static landing (A74, founder 2026-12-03).
// root="src". publicDir copies the favicon. The scene is a module of the landing only.
// No service worker. No backend.
export default defineConfig({
  root: "src",
  publicDir: "../static",
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    target: ["es2020", "safari16"],
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      input: { main: "src/index.html", privacy: "src/privacy/index.html" },
    },
  },
  server: { port: 60333, host: true },
  preview: { port: 60333, host: true },
});
