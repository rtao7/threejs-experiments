import { defineConfig } from "vite";
import { resolve } from "node:path";

// Each experiment is a separate page so the original badge and spring poster
// remain untouched while the motion-series layouts build alongside them.
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        poster: resolve(__dirname, "poster.html"),
        motionPosters: resolve(__dirname, "motion-posters.html"),
        motionHorizontal: resolve(__dirname, "motion-horizontal.html"),
        motionVertical: resolve(__dirname, "motion-vertical.html"),
        motionStory: resolve(__dirname, "motion-story.html"),
      },
    },
  },
});
