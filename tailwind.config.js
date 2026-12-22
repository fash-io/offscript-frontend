/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        offscript: {
          background: "var(--color-background)",
          surface: "var(--color-surface)",
          text: "var(--color-foreground)",
          muted: "var(--color-muted)",
          lime: "var(--color-accent)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)"],
        sans: ["var(--font-body)"],
        mono: ["var(--font-mono)"],
      },
      spacing: {
        "page-gutter": "var(--page-gutter)",
        section: "var(--section-spacing)",
        header: "var(--header-height)",
        "mobile-nav": "var(--mobile-nav-height)",
        content: "var(--content-width)",
      },
    },
  },
  plugins: [],
};
