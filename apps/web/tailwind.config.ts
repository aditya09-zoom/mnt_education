import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        mmt: {
          green: "#064B35",
          forest: "#063B2B",
          logo: "#144029",
          gold: "#D6A23A",
          "gold-soft": "#E9C46A",
          black: "#111111",
          neutral: "#F7F8F6",
          tint: "#EEF5F1",
        },
        navy: "#111111",
        brand: "#064B35",
        tint: "#EEF5F1",
        gold: "#D6A23A",
        accent: "#D6A23A",
      },
    },
  },
  plugins: [],
};
export default config;
