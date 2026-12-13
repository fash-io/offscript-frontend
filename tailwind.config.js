/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        offscript: {
          background: "#171717",
          surface: "#242424",
          text: "#F4F0E8",
          muted: "#A3A3A3",
          lime: "#D8FF3E",
        },
      },
      fontFamily: {
        display: ["Archivo", "Impact", "sans-serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
