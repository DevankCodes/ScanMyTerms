import type { Config } from "tailwindcss";

/** Brand tokens ported verbatim from the Flutter app's AppTheme. */
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#101418",
        paper: "#FAFAF8",
        night: "#0E1116",
        card: "#FFFFFF",
        cardDark: "#161B22",
        accent: "#2563EB",
        safe: "#16A34A",
        moderate: "#D97706",
        risky: "#DC2626",
        border: "rgba(255,255,255,0.08)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-grotesk)", "var(--font-inter)", "sans-serif"],
      },
      borderRadius: { xl: "16px", "2xl": "22px", "3xl": "32px" },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: { "fade-up": "fade-up 0.4s ease-out both" },
    },
  },
  plugins: [],
};
export default config;
