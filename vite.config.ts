import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

const appDirectory = fileURLToPath(new URL("./app", import.meta.url));

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  server: {
    watch: {
      usePolling: process.env.VITE_USE_POLLING === "true",
      interval: 300,
    },
  },
  resolve: {
    alias: {
      "@": appDirectory,
    },
  },
});
