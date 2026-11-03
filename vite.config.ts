import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";
import biome from "vite-plugin-biome";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());

  return {
    plugins: [react(), svgr({ svgrOptions: { icon: true } }), biome()],
    define: {
      global: "globalThis",
    },
    server: {
      proxy: {
        "/api": {
          target: env.VITE_BACKEND_TARGET,
          changeOrigin: true,
        },
        "/socket.io": {
          target: env.VITE_BACKEND_TARGET,
          ws: true,
        },
      },
    },
  };
});
