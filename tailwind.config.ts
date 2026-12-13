import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1b1b19",
        muted: "#767671",
        line: "#e8e8e2",
        shell: "#f6f6f3",
        brand: {
          50: "#fff4ec",
          100: "#ffe6d5",
          200: "#fed0b0",
          500: "#f97316",
          600: "#ea580c",
          700: "#c2410c",
          800: "#9a3412",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-sans)",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        skor: ["var(--font-skor)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        panel: "0 1px 2px rgba(24, 24, 20, 0.04)",
      },
    },
  },
  plugins: [],
};

export default config;
