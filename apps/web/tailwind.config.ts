import type { Config } from "tailwindcss";

// Sirf 5 design tokens
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#0B1B3F",
        brand: "#2F5BEA",
        tint: "#EEF3FF",
        gold: "#F5B83D",
        accent: "#F97316",
      },
    },
  },
  plugins: [],
};
export default config;
