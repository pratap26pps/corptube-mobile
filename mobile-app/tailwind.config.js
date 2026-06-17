/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#E8F1FA",
          100: "#C5DDF4",
          500: "#0A66C2",
          600: "#084F96",
          700: "#063A70",
          900: "#0A1628",
        },
        surface: {
          light: "#FFFFFF",
          dark: "#0F172A",
          card: "#1E293B",
        },
      },
      fontFamily: {
        sans: ["Inter"],
        display: ["Inter"],
      },
    },
  },
  plugins: [],
};
