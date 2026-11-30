import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  const configuredApiUrl =
  process.env.VITE_API_BASE_URL ||
  env.VITE_API_BASE_URL ||
  process.env.API_BASE_URL ||
  env.API_BASE_URL ||
  process.env.REACT_APP_API_BASE_URL ||
  env.REACT_APP_API_BASE_URL ||
  "http://127.0.0.1:8000";

const normalizedApiUrl = configuredApiUrl.replace(/\/+$/, "");

const apiBaseUrl = normalizedApiUrl.endsWith("/api")
  ? normalizedApiUrl
  : `${normalizedApiUrl}/api`;

  return {
    plugins: [react()],

    define: {
      "import.meta.env.VITE_API_BASE_URL": JSON.stringify(apiBaseUrl),
    },

    server: {
      host: process.env.HOST || "0.0.0.0",
      port: Number(process.env.PORT) || 5173,
      strictPort: true,
    },
  };
});