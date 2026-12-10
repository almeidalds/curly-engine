/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#006184',
          dark: '#005175',
          light: '#B0EEFC',
        },
      },
      fontFamily: {
        sans: ['Segoe UI', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        panel: '0 12px 28px rgba(31, 41, 55, 0.12)',
      },
    },
  },
  plugins: [],
};
