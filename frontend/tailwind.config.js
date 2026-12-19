/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FAF6EE",
        cream: "#F3ECDD",
        ink: "#1C1A16",
        pine: "#0E5A4C",
        pinedark: "#0A4439",
        clay: "#C05621",
        navy: "#14201C",
        panel: "#1B2A25",
        electric: "#0E5A4C",
        violet2: "#0E5A4C",
      },
      fontFamily: {
        sans: ["'Public Sans'", "system-ui", "sans-serif"],
        serif: ["Fraunces", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
