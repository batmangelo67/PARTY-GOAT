/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0e0c13",
        panel: "#1a1722",
        raised: "#25212f",
        line: "#353042",
        text: "#f4f1ea",
        muted: "#a29cb0",
        accent: "#d7ff3e",
        "accent-ink": "#1b2100",
        danger: "#ff5d55",
        info: "#9b8cff",
        pink: "#ff7ac6",
        orange: "#ffb547",
        cyan: "#4fe3ff",
      },
      fontFamily: {
        sans: [
          "ui-rounded",
          "SF Pro Rounded",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      borderRadius: {
        card: "1.5rem",
      },
      spacing: {
        tap: "3.5rem",
      },
      boxShadow: {
        chunky: "inset 0 -4px 0 rgba(0, 0, 0, 0.22)",
        lift: "0 10px 30px -12px rgba(0, 0, 0, 0.7)",
      },
    },
  },
  plugins: [],
};
