/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#142B4A",
          deep: "#0B1930",
          soft: "#1E3A5F",
        },
        teal: {
          DEFAULT: "#16A6A1",
          dark: "#118581",
          light: "#E5F6F4",
        },
        canvas: "#F5F7FA",
        surface: "#FFFFFF",
        ink: {
          primary: "#172B4D",
          secondary: "#718096",
        },
        status: {
          success: "#22966B",
          warning: "#E5A33D",
          error: "#D9534F",
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: "0 1px 3px rgba(11, 25, 48, 0.05), 0 8px 24px -4px rgba(11, 25, 48, 0.06)",
        elevated: "0 12px 32px -6px rgba(11, 25, 48, 0.12), 0 4px 12px -2px rgba(11, 25, 48, 0.05)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.55" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.35s ease-out both",
        "pulse-soft": "pulse-soft 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
