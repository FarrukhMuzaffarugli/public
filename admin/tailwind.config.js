/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          pink: "#FAD7E0",
          rose: "#F8A8BC",
          ink: "#222222",
          bg: "#F7F7F8",
        },
      },
      borderRadius: {
        "2xl": "1.5rem",
      },
      boxShadow: {
        card: "0 10px 40px rgba(248, 168, 188, 0.15)",
      },
    },
  },
  plugins: [],
};
