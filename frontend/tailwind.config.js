/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        utycc: {
          blue: '#0350a3',
          navy: '#1e3a8a',
          dark: '#02356a',
          light: '#dbeafe',
          accent: '#ff6b35',
        },
      },
      fontFamily: {
        oswald: ['Oswald', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
        padauk: ['Padauk', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
