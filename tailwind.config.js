/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      screens: {
        md: "820px",
      },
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
      keyframes: {
        "related-films-next": {
          from: { opacity: "0", transform: "translateX(16px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        "related-films-previous": {
          from: { opacity: "0", transform: "translateX(-16px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
      },
      animation: {
        "related-films-next":
          "related-films-next 280ms cubic-bezier(0.2,0.7,0.2,1) both",
        "related-films-previous":
          "related-films-previous 280ms cubic-bezier(0.2,0.7,0.2,1) both",
      },
    },
  },
  plugins: [],
};
