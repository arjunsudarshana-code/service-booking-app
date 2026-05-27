/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f4f8ff',
          100: '#e8f1ff',
          500: '#1d4ed8',
          600: '#1e40af',
        },
      },
    },
  },
  plugins: [],
}

