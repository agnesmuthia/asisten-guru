import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" agar hasil build bisa dibuka dari subfolder mana pun
// (Hostinger, GitHub Pages, atau dibuka langsung dari folder dist).
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1500 },
});
