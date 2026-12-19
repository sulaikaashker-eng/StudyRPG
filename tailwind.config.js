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
        // ALLEN Light-Mode Portal Palette
        background: '#FFFFFF',
        card: '#FFFFFF',
        border: '#E5E7EB',
        primary: '#0258E8',
        primaryLight: '#EBF2FF',
        primaryDark: '#0147C0',
        navy: '#0B1E40',
        navyLight: '#1E3A5F',
        text: {
          primary: '#0B1E40',
          secondary: '#4B5563',
          muted: '#6B7280',
        },
        success: '#059669',
        warning: '#D97706',
        info: '#0284C7',
        purple: '#7C3AED',
        // Status colors
        bgPrimaryLight: 'rgba(2, 88, 232, 0.1)',
        bgPrimaryLightText: 'rgba(2, 88, 232, 0.8)',
        bgNavyLight: 'rgba(11, 30, 64, 0.03)',
        bgSuccessLight: 'rgba(5, 150, 105, 0.1)',
        bgWarningLight: 'rgba(217, 119, 6, 0.1)',
        bgInfoLight: 'rgba(2, 132, 199, 0.1)',
        // Additional Tailwind-compatible colors
        secondary: '#4B5563',
        muted: '#6B7280',
        // Dark mode color tokens (mapped to CSS variables for darkMode: 'class')
        darkCard: '#18181B',
        darkBorder: '#303030',
        darkText: '#F4F4F5',
        darkMuted: '#71717A',
        // Dark mode palette overrides
        dark: {
          background: '#0b0c10',
          card: '#18181b',
          border: '#303030',
          primary: '#0258E8',
          text: {
            primary: '#f4f4f5',
            secondary: '#71717a',
            muted: '#9aa0a5',
          },
        },
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgb(0 0 0 / 0.05), 0 1px 2px -1px rgb(0 0 0 / 0.05)',
        'card-hover': '0 10px 25px -5px rgb(0 0 0 / 0.08), 0 8px 10px -6px rgb(0 0 0 / 0.04)',
        'focus-ring': '0 0 0 2px rgba(2, 88, 232, 0.15)',
      },
      borderRadius: {
        'card': '16px',
        'sm': '8px',
      },
    },
  },
  plugins: [],
}