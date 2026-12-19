/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FFFAF0",
        cream: "#F6E8CF",
        ink: "#2B2118",
        pine: "#BC4B26",
        pinedark: "#9A3A1B",
        clay: "#BC4B26",
        navy: "#211A13",
        panel: "#2B2218",
        electric: "#BC4B26",
        violet2: "#8A6D1F",
        line: "#E7D6B8",
        muted: "#6F5F4C",
      },
      fontFamily: {
        sans: ["Public Sans", "system-ui", "-apple-system", "sans-serif"],
        serif: ["Newsreader", "Georgia", "serif"], hand: ["Caveat", "cursive"],
      },
      boxShadow: {
        card: "0 2px 6px rgba(43,33,24,0.05), 0 10px 28px rgba(43,33,24,0.07)",
        panel: "0 18px 44px rgba(43,33,24,0.15)",
      },
    },
  },
  plugins: [],
};
