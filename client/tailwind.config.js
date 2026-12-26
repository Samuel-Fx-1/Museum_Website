/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        background: '#0B0B0C',
        surface: '#141416',
        elevated: '#1C1C1F',
        border: '#2A2A2E',
        text: '#EDE8DF',
        muted: '#9A958B',
        gold: '#C9A24B',
        amber: '#E0B25A',
      },
      fontFamily: {
        serif: ['"Playfair Display"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
