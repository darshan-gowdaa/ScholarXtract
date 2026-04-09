// vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { compression } from "vite-plugin-compression2";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),

    // ── Gzip (.gz) ─────────────────────────────────────────
    compression({
      algorithm: "gzip",
      include: /\.(js|css|html|svg|json|wasm)$/,
      threshold: 1024, // only compress files > 1 KB
      deleteOriginalAssets: false,
    }),

    // ── Brotli (.br) – best ratio, supported by all modern CDNs ──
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
    sourcemap: false, // no source maps in production
    assetsInlineLimit: 4096, // inline assets < 4 KB as base64



    rollupOptions: {
      output: {
        // Fine-grained chunk splitting
        manualChunks(id) {
          if (!id.includes("node_modules")) return;

          if (id.includes("xlsx")) return "excel";

          if (id.includes("framer-motion")) return "motion";

          if (id.includes("lucide-react")) return "icons";

          if (id.includes("react-dom") || id.includes("react/")) return "react-core";

          if (id.includes("react-toastify")) return "toast";

          // everything else in node_modules → vendor
          return "vendor";
        },

        // Stable, content-hashed filenames
        entryFileNames: "assets/[name]-[hash].js",
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash][extname]",
      },
    },
  },
});
