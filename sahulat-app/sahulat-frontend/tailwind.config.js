/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: ["selector", '[data-theme="dark"]'],
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: v("bg"),
        surface: v("surface"),
        sunk: v("sunk"),
        line: v("line"),
        ink: v("ink"),
        muted: v("muted"),
        primary: v("primary"),
        onprimary: v("onprimary"),
        accent: v("accent"),
        tint: v("tint"),
        good: v("good"),
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        body: ['"DM Sans"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgb(var(--shadow) / 0.06), 0 10px 28px -14px rgb(var(--shadow) / 0.22)",
        lift: "0 2px 4px rgb(var(--shadow) / 0.08), 0 22px 40px -18px rgb(var(--shadow) / 0.35)",
      },
    },
  },
  plugins: [],
};
