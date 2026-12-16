import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#F2542D",
          hover: "#E04420",
          soft: "#FFF1EB",
          border: "#FBD5C5",
          text: "#C93B18",
        },
        shell: {
          DEFAULT: "#1F1F1F",
          elevated: "#2A2A2A",
          border: "#363638",
          muted: "#8E8E93",
        },
        surface: {
          app: "#F4F4F5",
          card: "#FFFFFF",
          subtle: "#FAFAFA",
          border: "#E7E7E9",
        },
        ink: {
          primary: "#18181B",
          secondary: "#71717A",
          muted: "#A1A1AA",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        display: [
          "var(--font-bricolage)",
          "var(--font-inter)",
          "sans-serif",
        ],
      },
      borderRadius: {
        xl: "0.75rem",
        "2xl": "1rem",
      },
      boxShadow: {
        card: "0 1px 2px 0 rgba(24, 24, 27, 0.03)",
        rail: "0 10px 25px -5px rgba(0, 0, 0, 0.25)",
        brand: "0 4px 14px 0 rgba(242, 84, 45, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
