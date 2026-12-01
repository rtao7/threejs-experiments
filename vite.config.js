import { defineConfig } from "vite";
import { resolve } from "node:path";

// The hanging-badge study stays at `/`. The spring poster is a second
// page so the two experiments build together and neither replaces the other.
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        poster: resolve(__dirname, "poster.html"),
      },
    },
  },
});
