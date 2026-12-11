import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        fondo: "#102B24",
        esmeralda: "#174C3C",
        vino: "#751F32",
        dorado: "#C9A45C",
        marfil: "#F5F0E6",
        negro: "#101713",
      },
      // Sube el cuerpo de texto (text-sm) de 14 a 15px, el mínimo legible pedido;
      // text-xs se deja igual porque son etiquetas decorativas, no texto de lectura.
      fontSize: {
        sm: ["15px", { lineHeight: "1.4" }],
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-manrope)", "system-ui", "sans-serif"],
      },
      spacing: {
        "4.5": "1.125rem",
        "5.5": "1.375rem",
      },
      maxWidth: {
        app: "440px",
      },
      keyframes: {
        fadeUp: {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "none" },
        },
        floatY: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        snow: {
          from: { transform: "translate3d(0,-12vh,0)" },
          to: { transform: "translate3d(24px,112vh,0)" },
        },
        twinkle: {
          "0%, 100%": { opacity: ".35" },
          "50%": { opacity: "1" },
        },
        pulseDot: {
          "0%": { boxShadow: "0 0 0 0 rgba(201,164,92,.6)" },
          "100%": { boxShadow: "0 0 0 10px rgba(201,164,92,0)" },
        },
        sheetUp: {
          from: { transform: "translateY(100%)" },
          to: { transform: "translateY(0)" },
        },
      },
      animation: {
        fadeUp: "fadeUp .5s ease both",
        floatY: "floatY 6s ease-in-out infinite",
        snow: "snow 12s linear infinite",
        twinkle: "twinkle 2s ease-in-out infinite",
        pulseDot: "pulseDot 1.6s infinite",
        sheetUp: "sheetUp .32s cubic-bezier(0.32,0.72,0,1) both",
      },
    },
  },
  plugins: [],
};
export default config;
