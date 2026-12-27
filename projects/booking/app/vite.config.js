import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/projects/booking/",
  plugins: [react()],
  build: {
    outDir: "../",
    emptyOutDir: false,
    assetsDir: "assets",
    sourcemap: false
  }
});
