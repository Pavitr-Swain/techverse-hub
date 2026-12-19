/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FFFFFF",
        cream: "#F7F7F7",
        ink: "#0A0A0A",
        pine: "#008A44",
        pinedark: "#006E36",
        clay: "#00A651",
        navy: "#0F0F0F",
        panel: "#171717",
        electric: "#008A44",
        violet2: "#008A44",
        line: "#E5E5E5",
        muted: "#666666",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        serif: ["Archivo", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.04)",
        panel: "0 1px 2px rgba(0,0,0,0.05), 0 12px 40px rgba(0,0,0,0.08)",
      },
    },
  },
  plugins: [],
};
