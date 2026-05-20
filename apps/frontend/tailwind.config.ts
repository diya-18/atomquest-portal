import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1d2433",
        muted: "#667085",
        panel: "#ffffff",
        line: "#d9dee8",
        rose: "#d84f73",
        blush: "#fff1f4",
        oat: "#f8f0e7",
        mint: "#1f9f89",
        navy: "#263b65"
      },
      boxShadow: {
        soft: "0 12px 30px rgba(29, 36, 51, 0.08)"
      }
    }
  },
  plugins: []
} satisfies Config;
