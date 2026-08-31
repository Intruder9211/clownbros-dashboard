import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: "#FAF8F4",
          dark: "#26231F",
          secondary: "#F3EEE5",
          elevated: "#FFFFFF",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          muted: "#F3EEE5",
          hover: "#F9F6F0",
          active: "#EFE8DC",
          card: "#FFFFFF",
          dark: "#26231F",
        },
        border: {
          DEFAULT: "#E6DED2",
          subtle: "#EFE8DD",
          strong: "#D4C9B8",
          gold: "#DCC7A1",
        },
        gold: {
          50: "#FCFAF6",
          100: "#F7F2E8",
          200: "#EFE5D3",
          300: "#DCC7A1",
          400: "#C8AF7E",
          500: "#B39965",
          600: "#8E7548",
          DEFAULT: "#DCC7A1",
        },
        text: {
          primary: "#1A1816",
          heading: "#1A1816",
          secondary: "#5B5B5B",
          muted: "#8E8A84",
        },
        status: {
          success: "#4A8F63",
          warning: "#D49B34",
          danger: "#C75B56",
          info: "#5B8FC7",
        }
      },
      fontFamily: {
        serif: ["var(--font-fraunces)", "Fraunces", "Georgia", "serif"],
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "monospace"],
      },
      boxShadow: {
        luxury: "0 8px 30px rgba(0, 0, 0, 0.06), 0 0 1px 1px rgba(220, 199, 161, 0.3)",
        goldGlow: "0 0 20px -5px rgba(212, 155, 52, 0.3)",
        card: "0 4px 20px -2px rgba(0, 0, 0, 0.05), 0 0 0 1px #E6DED2",
        cardHover: "0 10px 30px -5px rgba(0, 0, 0, 0.08), 0 0 0 1px #DCC7A1",
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease-out forwards",
        "pulse-subtle": "pulseSubtle 3s infinite ease-in-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        pulseSubtle: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        }
      }
    },
  },
  plugins: [],
};

export default config;
