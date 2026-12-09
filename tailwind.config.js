/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: { extend: { colors: { bg: "var(--bg)", card: "var(--card)", card2: "var(--card2)", line: "var(--line)", tx: "var(--tx)", mut: "var(--mut)", acc: "#9333EA", acc2: "#A855F7" },
    fontFamily: { sans: ["Inter", "Segoe UI", "system-ui", "sans-serif"] } } },
  plugins: []
};
