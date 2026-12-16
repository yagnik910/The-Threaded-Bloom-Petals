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
        cream: {
          50: "#FDF9F3",
          100: "#FBF5EC",
          200: "#F4E8D6",
          300: "#EAD6BA",
        },
        blush: {
          100: "#FCEEEF",
          200: "#F6D9DB",
          300: "#ECBDC1",
          400: "#DF9DA3",
        },
        rose: {
          dusty: "#C97A7E",
          deep: "#A8595E",
          muted: "#D99B9E",
        },
        sage: {
          100: "#EBF0EA",
          200: "#D0DDD0",
          400: "#8DA28E",
          600: "#5F7661",
          700: "#475B49",
        },
        gold: {
          200: "#F0DFC0",
          400: "#D4A359",
          500: "#C28B3C",
          600: "#9E6D28",
        },
        charcoal: {
          900: "#241B18",
          800: "#352925",
          700: "#4F3F39",
          500: "#786660",
          300: "#B2A19B",
        },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Cormorant Garamond", "Georgia", "serif"],
        display: ["var(--font-display)", "Playfair Display", "Georgia", "serif"],
        sans: ["var(--font-sans)", "DM Sans", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 10px 35px -10px rgba(36, 27, 24, 0.08)",
        card: "0 18px 45px -15px rgba(36, 27, 24, 0.10)",
        glow: "0 0 45px rgba(212, 163, 89, 0.28)",
        candle: "0 0 65px 15px rgba(226, 163, 74, 0.32)",
      },
      borderRadius: {
        "2xl": "1.25rem",
        "3xl": "1.75rem",
        "4xl": "2.25rem",
      },
      keyframes: {
        marqueeLeft: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        marqueeRight: {
          "0%": { transform: "translateX(-50%)" },
          "100%": { transform: "translateX(0%)" },
        },
        flicker: {
          "0%, 100%": { transform: "scale(1) rotate(-1deg)", opacity: "0.95" },
          "25%": { transform: "scale(1.06, 0.96) rotate(2deg)", opacity: "1" },
          "50%": { transform: "scale(0.95, 1.07) rotate(-2deg)", opacity: "0.88" },
          "75%": { transform: "scale(1.04, 0.98) rotate(1deg)", opacity: "0.97" },
        },
        kenBurns: {
          "0%": { transform: "scale(1.0) translate3d(0, 0, 0)" },
          "50%": { transform: "scale(1.08) translate3d(-1%, -1%, 0)" },
          "100%": { transform: "scale(1.0) translate3d(0, 0, 0)" },
        },
        pulseRing: {
          "0%": { transform: "scale(0.95)", opacity: "0.7" },
          "70%": { transform: "scale(1.45)", opacity: "0" },
          "100%": { transform: "scale(1.45)", opacity: "0" },
        },
        petalFall: {
          "0%": { transform: "translateY(-10vh) translateX(0) rotate(0deg)", opacity: "0" },
          "15%": { opacity: "0.8" },
          "85%": { opacity: "0.7" },
          "100%": { transform: "translateY(105vh) translateX(40px) rotate(260deg)", opacity: "0" },
        },
      },
      animation: {
        "marquee-left": "marqueeLeft 34s linear infinite",
        "marquee-right": "marqueeRight 38s linear infinite",
        flicker: "flicker 2.4s ease-in-out infinite",
        "ken-burns": "kenBurns 22s ease-in-out infinite",
        "pulse-ring": "pulseRing 2.2s cubic-bezier(0.22, 1, 0.36, 1) infinite",
        "petal-fall": "petalFall 12s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
