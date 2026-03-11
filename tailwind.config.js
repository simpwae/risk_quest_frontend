/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#8B5CF6",
        "primary-dark": "#7C3AED",
        secondary: "#F59E0B",
        success: "#10B981",
        danger: "#EF4444",
        warning: "#F59E0B",
        accent: "#EC4899",
        dark: "#0F172A",
        "dark-lighter": "#1E293B",
        "dark-card": "#1E1B4B",
      },
      animation: {
        "pulse-fast": "pulse 0.5s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "bounce-slow": "bounce 2s infinite",
        "spin-slow": "spin 3s linear infinite",
        gradient: "gradient 3s ease infinite",
        float: "float 3s ease-in-out infinite",
      },
      keyframes: {
        gradient: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
      backgroundImage: {
        "gradient-game": "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        "gradient-card": "linear-gradient(135deg, #1E1B4B 0%, #312E81 100%)",
        "gradient-accent": "linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)",
      },
    },
  },
  plugins: [],
};
