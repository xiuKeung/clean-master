import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

// Use the independent framework checkout only when explicitly requested.
const framework = fileURLToPath(new URL("../../GameFramework/", import.meta.url));
export default defineConfig(({ mode }) => ({
  base: "./",
  ...(mode === "framework" && {
    resolve: { alias: { "mini-game-framework": framework + "index.ts" } },
    server: { fs: { allow: [".", framework] } },
  }),
}));
