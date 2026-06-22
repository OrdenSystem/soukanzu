import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite 開発サーバー設定。
// /api は FastAPI(8000) へプロキシし、CORS/SSE をシンプルに扱う。
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
      },
    },
  },
});
