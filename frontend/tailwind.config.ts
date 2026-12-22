import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#FAF9F5",
        card: "#FFFFFF",
        subtle: "#F2F0EA",
        hairline: "#E5E2DA",
        pine: {
          DEFAULT: "#1B4332",
          hover: "#143326",
          soft: "#EAF2EE",
        },
        ochre: {
          DEFAULT: "#B45309",
          soft: "#FEF3C7",
        },
        ink: "#1C1917",
        muted: "#57534E",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Source Sans 3", "Segoe UI", "sans-serif"],
        display: ["var(--font-display)", "Lexend", "Segoe UI", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
