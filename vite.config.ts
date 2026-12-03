import { defineConfig } from "vite";
export default defineConfig({
  base: "./",
  server: {
    host: "0.0.0.0",
    allowedHosts: true,
    port: Number(process.env.PORT || 5173),
  },
  build: { outDir: "dist" },
});
