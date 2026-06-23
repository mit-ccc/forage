import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";
import { fileURLToPath } from "url";
import { defineConfig } from "vite";
import { imagetools } from "vite-imagetools";
import { responsiveImageWidths } from "./src/constants";

const apiBaseUrl = "http://localhost:5001";

export default defineConfig({
  base: "/forage/",
  server: {
    port: 3002,
    proxy: {
      // Proxy API requests to the Flask backend
      "/api": {
        target: apiBaseUrl,
        changeOrigin: true,
      },
    },
  },
  plugins: [
    react(),
    svgr(),
    imagetools({
      defaultDirectives: (url) => {
        if (url.searchParams.has("responsive")) {
          return new URLSearchParams({
            w: responsiveImageWidths.sort().reverse().join(";"),
            format: ["webp", "avif"].join(";"),
            as: "picture",
            sizes: "Test",
          });
        }
        return new URLSearchParams();
      },
    }),
  ],
  build: {
    target: "esnext",
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          const match = /src\/pages\/([\w-]+)/.exec(id);
          if (match) {
            return match[1];
          }
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
