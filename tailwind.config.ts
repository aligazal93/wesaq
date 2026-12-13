import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        navy: "#01072c",
        brand: "#3d55f0",
        coral: "#ff6b4e",
        canvas: "#f4f5fa",
        ink: "#01072c",
        muted: "#4f5573",
        line: "#e1e4f0",
        success: "#1e7a55",
        warning: "#b7791f",
        danger: "#c8333a",
      },
      fontFamily: { sans: ["var(--font-readex)", "Arial", "sans-serif"] },
      boxShadow: { card: "0 6px 20px -6px rgba(13,38,69,.06)" },
    },
  },
  plugins: [],
};

export default config;
