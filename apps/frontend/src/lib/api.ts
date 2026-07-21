import axios from "axios";

// Provide ImportMeta typing for Vite env vars to satisfy TypeScript
declare global {
  interface ImportMetaEnv {
    readonly VITE_API_URL?: string;
    readonly DEV?: boolean;
    readonly PROD?: boolean;
  }
  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
}

const defaultApiBaseUrl = import.meta.env.PROD
  ? "https://atomquest-portal-g9rz.onrender.com/api"
  : "/api";

const apiBaseUrl = import.meta.env.VITE_API_URL ?? defaultApiBaseUrl;

export const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true
});

export function downloadUrl(path: string) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${apiBaseUrl}${normalizedPath}`;
}
