import axios from "axios";

export const api = axios.create({
  baseURL: "/api",
  withCredentials: true
});

export function downloadUrl(path: string) {
  return `/api${path}`;
}
