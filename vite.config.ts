import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

const project = fileURLToPath(new URL(".", import.meta.url));
const framework = fileURLToPath(
  new URL("../../GameFramework/", import.meta.url),
);
export default defineConfig(({ mode }) => ({
  root: "src",
  base: "./",
  server: {
    fs: { allow: mode === "framework" ? [project, framework] : [project] },
  },
  ...(mode === "framework" && {
    resolve: { alias: { "mini-game-framework": framework + "index.ts" } },
  }),
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    // Pages serves the repository root. Reuse the existing image files there.
    rollupOptions:
      mode === "pages"
        ? {
            output: {
              entryFileNames: "web/[name]-[hash].js",
              chunkFileNames: "web/[name]-[hash].js",
              assetFileNames: (asset) =>
                asset.names[0]?.endsWith(".webp")
                  ? "src/assets/[name][extname]"
                  : "web/[name]-[hash][extname]",
            },
          }
        : {},
  },
}));
