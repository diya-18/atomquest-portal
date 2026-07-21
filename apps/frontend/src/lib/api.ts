import axios from "axios";

// Provide ImportMeta typing for Vite env vars to satisfy TypeScript
declare global {
  interface ImportMetaEnv {
    readonly VITE_API_URL?: string;
  }
  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "/api",
  withCredentials: true
});

export function downloadUrl(path: string) {
  return `/api${path}`;
}
