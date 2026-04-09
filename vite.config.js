// vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    target: 'esnext',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('xlsx')) return 'excel';
            if (
              id.includes('react') || 
              id.includes('framer-motion') || 
              id.includes('lucide') || 
              id.includes('toastify')
            ) {
              return 'vendor';
            }
          }
        },
      },
    },
  },
});
