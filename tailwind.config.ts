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
        paper: {
          DEFAULT: "#F2EFE7",
          alt: "#EAE9E4",
          peach: "#FCEAE2",
          ice: "#EAF0F8",
          sage: "#EAF0E8",
          lavender: "#F0EDF8",
        },
        ink: {
          DEFAULT: "#171817",
          elevated: "#222322",
          muted: "#6B6A65",
        },
        accent: {
          orange: "#F15A3B",
          cobalt: "#3154D9",
        },
        background: {
          DEFAULT: "#F2EFE7",
          dark: "#171817",
          secondary: "#EAE9E4",
          elevated: "#FFFFFF",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          muted: "#EAE9E4",
          hover: "#F7F5F0",
          active: "#E2DFD7",
          card: "#FFFFFF",
          dark: "#171817",
        },
        border: {
          DEFAULT: "rgba(23, 24, 23, 0.13)",
          subtle: "rgba(23, 24, 23, 0.08)",
          strong: "rgba(23, 24, 23, 0.28)",
          orange: "#F15A3B",
          cobalt: "#3154D9",
        },
        text: {
          primary: "#171817",
          heading: "#171817",
          secondary: "#4A4945",
          muted: "#6B6A65",
        },
        status: {
          success: "#2E7D52",
          warning: "#D97706",
          danger: "#DC2626",
          info: "#3154D9",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Space Grotesk", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "Inter", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Instrument Serif", "Georgia", "serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "monospace"],
      },
      boxShadow: {
        studio: "0 1px 2px rgba(23, 24, 23, 0.04)",
        studioHover: "0 12px 30px -8px rgba(23, 24, 23, 0.12)",
        card: "0 1px 3px rgba(23, 24, 23, 0.04)",
        cardHover: "0 10px 28px -6px rgba(23, 24, 23, 0.10)",
      },
      animation: {
        "fade-in": "fadeIn 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards",
        "pulse-subtle": "pulseSubtle 3s infinite ease-in-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseSubtle: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.55" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
