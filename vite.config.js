// vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { compression } from "vite-plugin-compression2";

export default defineConfig({
  server: {
    host: true,
    proxy: {
      // proxy /api/* to local backend in dev — no CORS header needed
      "/api": {
        target: "http://localhost:5050",
        changeOrigin: true,
      },
    },
  },
  plugins: [
    react(),
    tailwindcss(),

    // Gzip
    compression({
      algorithm: "gzip",
      include: /\.(js|css|html|svg|json|wasm)$/,
      threshold: 1024,
      deleteOriginalAssets: false,
    }),

    // Brotli
    compression({
      algorithm: "brotliCompress",
      include: /\.(js|css|html|svg|json|wasm)$/,
      threshold: 1024,
      deleteOriginalAssets: false,
    }),
  ],

  build: {
    target: "esnext",
    cssCodeSplit: true,
    sourcemap: false,
    assetsInlineLimit: 8192,
    minify: "oxc",
    cssMinify: true,
    reportCompressedSize: false,
    modulePreload: { polyfill: false },
    chunkSizeWarningLimit: 800,

    rollupOptions: {
      treeshake: {
        moduleSideEffects: false,
      },
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("xlsx")) return "excel";
          if (id.includes("framer-motion")) return "motion";
          if (id.includes("lucide-react")) return "icons";
          if (id.includes("react-dom") || id.includes("react/")) return "react-core";
          if (id.includes("react-toastify")) return "toast";
          return "vendor";
        },
        entryFileNames: "assets/[name]-[hash].js",
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash][extname]",
      },
    },
  },
});
