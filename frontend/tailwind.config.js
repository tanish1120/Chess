/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Same colours and fonts as the portfolio site
      colors: {
        paper: "#faf9f5",
        card: "#f0eee6",
        ink: "#141413",
        secondary: "#5e5d59",
        clay: "#d97757",
        cream: "#f7efe4",
        amber: "#efc383", // last move
        moss: "#8fae7b", // selected piece
      },
      fontFamily: {
        sans: ['"Hanken Grotesk Variable"', "system-ui", "sans-serif"],
        serif: ['"Source Serif 4 Variable"', "Georgia", "serif"],
      },
    },
  },
  plugins: [],
}
