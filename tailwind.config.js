/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: "#0A0E1A",
        surface: {
          variant: "#37333e",
          card: "rgba(26, 32, 53, 0.5)",
          dark: "rgba(4, 7, 13, 0.7)",
          lowest: "#100d16",
          low: "#1d1a24",
          high: "#2c2833",
          highest: "#37333e",
        },
        primary: {
          DEFAULT: "#7C3AED", // Violet
          container: "#7c3aed",
          fixed: "#eaddff",
          dim: "#d2bbff",
        },
        secondary: {
          DEFAULT: "#06B6D4", // Cyan
          container: "#03b5d3",
          fixed: "#acedff",
        },
        tertiary: {
          DEFAULT: "#F59E0B", // Amber
          dim: "#ffb784",
          fixed: "#ffdcc6",
        },
        success: {
          DEFAULT: "#0CE688", // Emerald
        },
        error: {
          DEFAULT: "#FF3366", // Red-pink
          container: "#93000a",
        },
        on: {
          background: "#e8dfee",
          surface: {
            DEFAULT: "#e8dfee",
            variant: "#ccc3d8",
          }
        }
      },
      borderRadius: {
        DEFAULT: "0.5rem",
        sm: "0.25rem",
        lg: "0.75rem",
        xl: "1rem",
        "2xl": "1.5rem",
        full: "9999px"
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"]
      },
      boxShadow: {
        glass: "inset 1px 1px 0px 0px rgba(255,255,255,0.12), 0 25px 50px -12px rgba(0,0,0,0.5)",
        "glass-edge": "inset 0.5px 0.5px 0px rgba(255,255,255,0.08)",
        primary: "0 0 25px rgba(124,58,237,0.55)",
        secondary: "0 0 25px rgba(6,182,212,0.55)",
      }
    },
  },
  plugins: [],
}
