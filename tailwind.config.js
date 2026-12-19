/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Updated Palette for EdTech Portal Look
        background: '#F8FAFC', // Slate 50
        card: '#FFFFFF',
        border: '#E2E8F0', // Slate 200
        text: {
          primary: '#0F172A', // Slate 900
          secondary: '#475569', // Slate 600
        },
        primary: {
          DEFAULT: '#2563EB', // Blue 600
          light: '#EFF6FF', // Blue 50
        },
        success: '#10B981', // Emerald 500
        warning: '#F59E0B', // Amber 500
      }
    },
  },
  plugins: [],
}
