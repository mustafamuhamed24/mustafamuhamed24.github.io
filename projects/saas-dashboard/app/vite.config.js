import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The build lands one level up, in projects/saas-dashboard/, which is the
// folder GitHub Pages serves. Keep base in step with that address.
export default defineConfig({
  base: "/projects/saas-dashboard/",
  plugins: [react()],
  build: {
    outDir: "../",
    emptyOutDir: false,
    assetsDir: "assets",
    sourcemap: false
  }
});
