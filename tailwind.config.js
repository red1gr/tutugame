/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Archivo Variable"', "system-ui", "sans-serif"],
      },
      colors: {
        paper: "#eceeea",
        ink: "#16181d",
        muted: "#5c6068",
        rule: "#c9ccc5",
        accent: "var(--accent)",
      },
    },
  },
  plugins: [],
};
