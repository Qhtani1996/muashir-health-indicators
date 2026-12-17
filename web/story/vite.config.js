import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";

// One ES module and one stylesheet, committed to the site so the Quarto build needs no Node.
export default defineConfig({
  plugins: [react()],
  define: {"process.env.NODE_ENV": JSON.stringify("production")},
  build: {
    outDir: "../../site/challenge/story",
    emptyOutDir: true,
    lib: {entry: "src/main.jsx", formats: ["es"], fileName: () => "story.js"},
    rollupOptions: {output: {assetFileNames: "story[extname]"}},
    cssCodeSplit: false,
  },
});
