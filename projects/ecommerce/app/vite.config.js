import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The build is written one level up, into projects/ecommerce/ itself, because
// that is the folder GitHub Pages serves for the demo. Keep the base path in
// step with the address the demo lives at: /projects/ecommerce/.
export default defineConfig({
  base: "/projects/ecommerce/",
  plugins: [react()],
  build: {
    outDir: "../",
    emptyOutDir: false,
    assetsDir: "assets",
    sourcemap: false
  }
});
