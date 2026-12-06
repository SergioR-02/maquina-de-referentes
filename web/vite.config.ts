import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // En desarrollo la página sale del puerto 5173 y pide los datos a Flask, en el 5000:
  // sin este puente, `fetch("/api/nichos")` respondería 404 desde el servidor de Vite.
  server: { proxy: { "/api": "http://127.0.0.1:5000" } },
  build: { outDir: "dist", emptyOutDir: true },
});
