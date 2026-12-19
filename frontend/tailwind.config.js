/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'Plus Jakarta Sans'", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        primary: {
          50: "#F3F2FE",
          100: "#E7E5FD",
          200: "#CFCBFA",
          300: "#AEA7F5",
          400: "#8579ED",
          500: "#5B50E0",
          600: "#4B3FD1",
          700: "#3D32B3",
        },
        ink: {
          DEFAULT: "#14183A",
          muted: "#6B7280",
          subtle: "#9CA3AF",
        },
        surface: {
          DEFAULT: "#FAFAFC",
          card: "#FFFFFF",
          border: "#ECEDF3",
        },
        pastel: {
          lavender: "#EFEAFE",
          peach: "#FFF1E6",
          mint: "#E6F7EE",
          sky: "#E8F4FD",
        },
      },
      borderRadius: {
        card: "16px",
        btn: "12px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(20, 24, 58, 0.03), 0 4px 16px rgba(20, 24, 58, 0.04)",
        soft: "0 2px 8px rgba(20, 24, 58, 0.06)",
      },
    },
  },
  plugins: [],
};
