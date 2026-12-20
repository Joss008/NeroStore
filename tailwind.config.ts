import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    screens: {
      xs: "380px",
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px",
    },
    extend: {
      colors: {
        // NeroStore Dark Luxury Palette
        canvas: "#080808",
        surface: {
          DEFAULT: "#121214",
          elevated: "#1B1B1F",
          subtle: "#161619",
        },
        ink: {
          DEFAULT: "#F5F5F5",
          secondary: "#A1A1AA",
          muted: "#71717A",
        },
        // Compatibility aliases mapped to the unified Dark Luxury tokens
        scene: {
          950: "#080808",
          900: "#121214",
          800: "#1B1B1F",
          700: "#232329",
          600: "#2E2E36",
          500: "#3F3F46",
        },
        accent: {
          DEFAULT: "#EF4444",
          light: "#F87171",
          dark: "#DC2626",
          muted: "rgba(239, 68, 68, 0.14)",
        },
        success: "#22C55E",
        warning: "#EAB308",
        // Game rarity tokens (calibrated saturation)
        mythic: "#EF4444",
        legendary: "#EAB308",
        rare: "#A855F7",
        uncommon: "#22D3EE",
        common: "#A1A1AA",
      },
      fontFamily: {
        display: ["var(--font-display)", "var(--font-body)", "system-ui", "sans-serif"],
        editorial: ["var(--font-display)", "var(--font-body)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 0 0 rgba(255, 255, 255, 0.04) inset, 0 12px 32px -12px rgba(0, 0, 0, 0.7)",
        "card-hover":
          "0 1px 0 0 rgba(255, 255, 255, 0.08) inset, 0 20px 44px -12px rgba(0, 0, 0, 0.85)",
        elevated: "0 20px 50px -16px rgba(0, 0, 0, 0.85)",
        "accent-sm": "0 8px 24px -8px rgba(239, 68, 68, 0.45)",
      },
      keyframes: {
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "scale-in": {
          "0%": { opacity: "0", transform: "scale(0.96)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "float-subtle": {
          "0%, 100%": { transform: "translate3d(0, 0, 0)" },
          "50%": { transform: "translate3d(0, -8px, 0)" },
        },
        "hero-progress": {
          "0%": { transform: "scaleX(0)" },
          "100%": { transform: "scaleX(1)" },
        },
        "stage-in-right": {
          "0%": { opacity: "0", transform: "translateX(30px) scale(0.94)" },
          "100%": { opacity: "1", transform: "translateX(0) scale(1)" },
        },
        "stage-in-left": {
          "0%": { opacity: "0", transform: "translateX(-30px) scale(0.94)" },
          "100%": { opacity: "1", transform: "translateX(0) scale(1)" },
        },
      },
      animation: {
        "fade-in-up": "fade-in-up 0.45s cubic-bezier(0.22, 1, 0.36, 1) both",
        "fade-in": "fade-in 0.3s ease-out both",
        "scale-in": "scale-in 0.3s cubic-bezier(0.22, 1, 0.36, 1) both",
        shimmer: "shimmer 2.2s linear infinite",
        "float-subtle": "float-subtle 6s ease-in-out infinite",
        "hero-progress": "hero-progress 6s linear forwards",
        "stage-in-right":
          "stage-in-right 0.45s cubic-bezier(0.22, 1, 0.36, 1) both",
        "stage-in-left":
          "stage-in-left 0.45s cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [],
};

export default config;
